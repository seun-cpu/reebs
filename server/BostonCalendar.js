// server/bostonCalendar.js
import puppeteer from "puppeteer";

/* -------------------------------------------------
   BostonCalendar Cache — caches events per YYYY-MM-DD
   Prevents re-fetching during swaps (20 min TTL)
-------------------------------------------------- */
const bcalCache = new Map();   // Map<string, { timestamp:number, events:Array }>
const BCAL_CACHE_TTL_MS = 1000 * 60 * 20; // 20 minutes

/**
 * Fetch events for a specific date from The Boston Calendar
 * `date` can be: { day, month, year } OR a JS Date
 */
export async function getBostonCalendarEvents(date) {
  let day, month, year;

  if (date instanceof Date) {
    day = date.getDate();
    month = date.getMonth() + 1;
    year = date.getFullYear();
  } else if (date && typeof date === "object") {
    ({ day, month, year } = date);
  } else {
    throw new Error(
      "getBostonCalendarEvents(date) expects a Date or { day, month, year }"
    );
  }

  // Convert to YYYY-MM-DD for caching
  const cacheKey = `${year}-${String(month).padStart(2, "0")}-${String(
    day
  ).padStart(2, "0")}`;

  // 🧠 STEP 1 — Check Cache
  const cached = bcalCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < BCAL_CACHE_TTL_MS) {
    console.log("💾 Using cached BostonCalendar events for", cacheKey);
    return cached.events;
  }

  // 🧠 STEP 2 — Fetch fresh data
  const url = `https://www.thebostoncalendar.com/events?day=${day}&month=${month}&year=${year}`;
  console.log("🌐 Fetching BostonCalendar events from:", url);

  const browser = await puppeteer.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  const page = await browser.newPage();
  await page.goto(url, { waitUntil: "networkidle2", timeout: 60000 });

  await page.waitForSelector("#events li.event", { timeout: 15000 });

  const extracted = await page.evaluate(() => {
    const items = Array.from(document.querySelectorAll("#events li.event"));

    return items
      .map((el) => {
        const titleEl = el.querySelector("h3 a");
        if (!titleEl) return null;

        const title = titleEl.innerText?.trim();
        const url = titleEl.href || null;

        const time = el.querySelector(".time")?.innerText?.trim() || null;
        const location =
          el.querySelector(".location")?.innerText?.trim() || "Boston";

        return { title, url, time, location };
      })
      .filter(Boolean);
  });

  console.log(
    `🎉 Extracted ${extracted.length} events for ${month}/${day}/${year}`
  );

  await browser.close();

  // 🧠 STEP 3 — Save fresh results to cache
  bcalCache.set(cacheKey, {
    timestamp: Date.now(),
    events: extracted,
  });

  return extracted;
}

/**
 * Convert scraped BostonCalendar events to unified SmartPlan event format
 */
export function mapBostonCalendarToEvent(ev) {
  if (!ev || !ev.title) return null;

  const titleLower = ev.title.toLowerCase();

  const blacklistTerms = [
    "things to do",
    "festive",
    "visit during",
    "bars",
    "restaurants",
    "holiday season",
    "guide",
  ];

  if (blacklistTerms.some((t) => titleLower.includes(t))) return null;

  let approx = 20;
  const priceMatch = ev.title.match(/\$(\d+)/);
  if (priceMatch) approx = Number(priceMatch[1]);

  let startISO = null;
  try {
    if (ev.time) startISO = new Date(ev.time).toISOString();
  } catch {}

  let category = "Activity";
  if (titleLower.includes("concert") || titleLower.includes("music")) {
    category = "Concert";
  } else if (titleLower.includes("night") || titleLower.includes("party")) {
    category = "Nightlife";
  } else if (titleLower.includes("museum")) {
    category = "Activity";
  } else if (
    titleLower.includes("class") ||
    titleLower.includes("workshop")
  ) {
    category = "Activity";
  }

  const tags = [];
  if (titleLower.includes("free")) tags.push("Free");
  if (titleLower.includes("holiday")) tags.push("Seasonal");
  if (titleLower.includes("kids")) tags.push("Family");
  if (titleLower.includes("music")) tags.push("Music");
  if (titleLower.includes("class")) tags.push("Creative");

  return {
    id:
      "bcal-" +
      Buffer.from(ev.url || ev.title).toString("base64").slice(0, 12),
    title: ev.title,
    where: ev.location || "Boston",
    url: ev.url,
    start: startISO,
    price: `$${approx}`,
    category,
    tags,
    source: "BostonCalendar",
    _approxPrice: approx,
    _kind: category === "Nightlife" ? "nightlife" : "activity",
    description: `${category} · ${tags.slice(0, 2).join(" • ")}`.trim(),
  };
}
