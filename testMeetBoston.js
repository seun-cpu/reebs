// testMeetBoston.js
import puppeteer from "puppeteer";

async function scrapeMeetBoston() {
  console.log("Launching Puppeteer…");

  const browser = await puppeteer.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  const page = await browser.newPage();
  const url = "https://www.meetboston.com/events/today/";

  console.log("Loading page...");
  await page.goto(url, { waitUntil: "networkidle2", timeout: 60000 });

  // Wait for event cards (new selector)
  await page.waitForSelector(".tout-card.tout-event", { timeout: 20000 })
    .catch(() => console.log("⚠️ Event selector not found — trying fallback."));

  const events = await page.evaluate(() => {
    const cards = Array.from(document.querySelectorAll(".tout-card.tout-event"));

    return cards.map(card => {
      const title =
        card.querySelector(".tout-card__title")?.textContent?.trim() || null;

      const url =
        card.querySelector("a.tout-card__wrapper")?.href || null;

      const date =
        card.querySelector(".tout-card__date")?.textContent?.trim() || null;

      const location =
        card.querySelector(".tout-card__meta")?.textContent?.trim() || null;

      return { title, url, date, location };
    });
  });

  await browser.close();

  return events.filter(e => e.title);
}

scrapeMeetBoston()
  .then(events => {
    console.log("Scraped Events:", events);
    console.log("Total:", events.length);
  })
  .catch(err => {
    console.error("Scrape error:", err);
  });
