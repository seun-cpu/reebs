// server/index.js
import express from "express";
import cors from "cors";
import fetch from "node-fetch";
import dotenv from "dotenv";

dotenv.config();

import {
  inferBaseCluster,
  assignClusterForPlace,
  getAllowedClustersForWindow,
} from "./locationEngine.js";

import { getPatchEvents } from "./patch.js";
import { LOCAL_SPOTS } from "./localSpots.js";
import { getBostonCalendarEvents } from "./bostonCalendar.js";
import { LOCAL_MUSEUMS } from "./localMuseums.js";

/* --------------------------------------
   SIMPLE DESCRIPTION BUILDER
-------------------------------------- */
function buildDescription(item) {
  if (item.description) return item.description;
  const vibeText = (item.vibe || item.tags || []).slice(0, 2).join(" • ");
  const category = item.category || "";
  const city = item.city || item.where || "";
  return [vibeText, category, city].filter(Boolean).join(" · ");
}

/* --------------------------------------
   ENV + APP SETUP
-------------------------------------- */
console.log("🧩 ENV loaded:", {
  TM_KEY: !!process.env.TM_KEY,
  PORT: process.env.PORT,
});

/* BostonCalendar cache (used inside getBostonCalendarEvents module) */
const bcalCache = new Map();
const BCAL_CACHE_TTL_MS = 20 * 60 * 1000; // not directly used here but kept for reference

const app = express();
app.use(cors());
app.use(express.json());

/* --------------------------------------
   HELPERS
-------------------------------------- */

// Great-circle distance in miles between two lat/lng pairs
function haversineMiles(lat1, lng1, lat2, lng2) {
  if (
    typeof lat1 !== "number" ||
    typeof lng1 !== "number" ||
    typeof lat2 !== "number" ||
    typeof lng2 !== "number"
  ) {
    return Infinity;
  }

  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 3958.8; // Earth radius in miles
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}

function safeNumber(n, fallback = 0) {
  const x = Number(n);
  return Number.isNaN(x) ? fallback : x;
}

function makeKey(item) {
  return `${item?.title || ""}|${item?.where || ""}`.toLowerCase();
}

function parseTimeHHMM(t) {
  if (!t) return null;
  const [h, m] = t.split(":").map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return null;
  return { h, m };
}

function durationHours(startTime, endTime) {
  const s = parseTimeHHMM(startTime);
  const e = parseTimeHHMM(endTime);
  if (!s || !e) return null;
  return e.h + e.m / 60 - (s.h + s.m / 60);
}

function withinTimeWindow(dateTimeStr, startTime, endTime) {
  if (!dateTimeStr || !startTime || !endTime) return true;
  const d = new Date(dateTimeStr);
  if (Number.isNaN(d.getTime())) return true;

  const eventHour = d.getHours() + d.getMinutes() / 60;
  const s = parseTimeHHMM(startTime);
  const e = parseTimeHHMM(endTime);
  if (!s || !e) return true;

  const startHr = s.h + s.m / 60;
  const endHr = e.h + e.m / 60;

  // Soft window: +/- 1 hour
  return eventHour >= startHr - 1 && eventHour <= endHr + 1;
}

/* --------------------------------------
   BOSTON CALENDAR → UNIFIED FORMAT
-------------------------------------- */

function mapBostonCalendarToEvent(ev) {
  if (!ev || !ev.title) return null;

  const titleLower = ev.title.toLowerCase();
  const blacklist = [
    "things to do",
    "festive",
    "visit during",
    "bars",
    "restaurants",
    "holiday season",
    "guide",
    "free museums",
    "museum days",
    "family days",
    "20+",
    "10+",
    "list",
    "roundup",
  ];
  if (blacklist.some((t) => titleLower.includes(t))) return null;
  if (/^\d+\+/.test(titleLower)) return null;

  if (titleLower.includes("museums") && !titleLower.includes("museum"))
    return null;

  if (!ev.time || !/\d{1,2}:\d{2}/.test(ev.time)) return null;

  let approx = 20;
  const priceMatch = ev.title.match(/\$(\d+)/);
  if (priceMatch) approx = Number(priceMatch[1]);

  let startISO = null;
  try {
    startISO = ev.time ? new Date(ev.time).toISOString() : null;
  } catch {}

  let category = "Activity";
  if (titleLower.includes("concert") || titleLower.includes("music"))
    category = "Concert";
  else if (
    titleLower.includes("night") ||
    titleLower.includes("party") ||
    titleLower.includes("club")
  )
    category = "Nightlife";
  else if (titleLower.includes("class") || titleLower.includes("workshop"))
    category = "Activity";
  else if (titleLower.includes("museum")) category = "Activity";

  const tags = [];
  if (titleLower.includes("free")) tags.push("Free");
  if (titleLower.includes("holiday")) tags.push("Seasonal");
  if (titleLower.includes("kids")) tags.push("Family");
  if (titleLower.includes("music")) tags.push("Music");
  if (titleLower.includes("class")) tags.push("Creative");

  return {
    id: "bcal-" + Buffer.from(ev.url || ev.title).toString("base64").slice(0, 12),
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
    description: `${category} · ${tags.slice(0, 2).join(" • ")}`,
  };
}

/* --------------------------------------
   MOODS + FOOD KEYWORDS
-------------------------------------- */

const ROLE_PREFERENCES = {
  Food: ["Restaurant", "Brunch", "Dessert", "Local Spot"],
  Activity: [
    "Activity",
    "Event",
    "Concert",
    "Sports",
    "Comedy",
    "Festival",
    "Museum",
  ],
  Nightcap: ["Nightlife", "Bar", "Club", "Rooftop"],
};

const MOOD_TAGS = {
  chill: ["Chill", "Casual", "Relaxed", "Cozy", "Low-Key"],
  romantic: ["Romantic", "Date Night", "Rooftop", "Wine Bar", "Intimate"],
  fun: ["Fun", "Games", "Arcade", "Group", "Lively"],
  creative: ["Art", "Creative", "Paint", "Interactive", "Museum"],
  turnt: ["Club", "Dance", "High-Energy", "Party", "Late Night"],
};

function normalizeMood(mood, prompt = "") {
  const text = `${mood || ""} ${prompt || ""}`.toLowerCase();
  if (text.includes("romantic") || text.includes("date")) return "romantic";
  if (text.includes("turnt") || text.includes("lit") || text.includes("club"))
    return "turnt";
  if (text.includes("creative") || text.includes("art") || text.includes("museum"))
    return "creative";
  if (text.includes("fun")) return "fun";
  if (text.includes("chill") || text.includes("low key")) return "chill";
  return (mood || "chill").toLowerCase();
}

const FOOD_KEYWORDS = {
  pizza: ["pizza", "slice", "pizzeria"],
  mexican: ["mexican", "taco", "burrito", "taqueria"],
  italian: ["italian", "trattoria", "ristorante", "pasta"],
  sushi: ["sushi", "omakase"],
  burgers: ["burger", "smash burger", "cheeseburger"],
  chinese: ["chinese", "dumpling"],
  thai: ["thai", "pad thai"],
  indian: ["indian", "curry", "tandoor"],
  seafood: ["seafood", "oyster", "lobster", "clam"],
  brunch: ["brunch", "pancake", "waffle", "eggs benny"],
};

function getFoodMatches(prompt = "") {
  const text = prompt.toLowerCase();
  const wants = new Set();
  for (const [label, keywords] of Object.entries(FOOD_KEYWORDS)) {
    if (keywords.some((k) => text.includes(k))) wants.add(label);
  }
  return wants;
}

/* --------------------------------------
   TICKETMASTER FETCH + MAP
-------------------------------------- */

function toTicketmasterEventObject(ev, location) {
  const venue = ev._embedded?.venues?.[0];
  const segment = ev.classifications?.[0]?.segment?.name || "Event";
  const genre = ev.classifications?.[0]?.genre?.name || null;
  const subGenre = ev.classifications?.[0]?.subGenre?.name || null;
  const tags = [segment, genre, subGenre].filter(Boolean);

  let approx = 30;
  let price = "Unknown";

  const priceRange = ev.priceRanges?.[0];
  if (priceRange) {
    const min = safeNumber(priceRange.min, 30);
    const max = safeNumber(priceRange.max, min);
    approx = (min + max) / 2;
    price = min === max ? `$${min}` : `$${max}`;
  }

  const description = buildDescription({
    description: ev.info || ev.pleaseNote || "",
    vibe: tags,
    category: segment,
    city: venue?.city?.name || location,
  });

  return {
    id: ev.id,
    title: ev.name,
    start: ev.dates?.start?.dateTime || ev.dates?.start?.localDate || null,
where: venue?.name || venue?.city?.name || location,
venueName: venue?.name || null,
    url: ev.url || `https://www.ticketmaster.com/event/${ev.id}`,
    price,
    category: segment,
    tags,
    image: ev.images?.[0]?.url || null,
    source: "Ticketmaster",
    description,
    _approxPrice: approx,
    _kind: "activity",
    clusterId: "ticketmaster",
  };
}

async function getTicketmasterEvents(location) {
  try {
    const url = `https://app.ticketmaster.com/discovery/v2/events.json?apikey=${
      process.env.TM_KEY
    }&city=${encodeURIComponent(location)}&size=200&sort=date,asc`;

    const res = await fetch(url);
    const data = await res.json();

    if (!data._embedded?.events) return [];

    const events = data._embedded.events.map((ev) =>
      toTicketmasterEventObject(ev, location)
    );

    const now = new Date();
    const todayStr = now.toISOString().split("T")[0];

    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split("T")[0];

    const weekend = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(now);
      d.setDate(now.getDate() + i);
      if ([5, 6, 0].includes(d.getDay())) {
        weekend.push(d.toISOString().split("T")[0]);
      }
    }

    const filtered = events.filter((e) => {
      if (!e.start) return false;
      const dateStr = new Date(e.start).toISOString().split("T")[0];
      return (
        dateStr === todayStr ||
        dateStr === tomorrowStr ||
        weekend.includes(dateStr)
      );
    });

    return filtered.length > 0 ? filtered.slice(0, 40) : events.slice(0, 40);
  } catch (err) {
    console.error("❌ Ticketmaster error:", err.message);
    return [];
  }
}

/* --------------------------------------
   LOCAL SPOTS → UNIFIED FORMAT
-------------------------------------- */

function getLocalEventsForLocation(location = "Boston") {
  const loc = (location || "boston").toLowerCase().trim();

  // ZIP → neighborhood-ish
  const ZIP_MAP = {
    "02108": "downtown",
    "02109": "north end",
    "02110": "downtown",
    "02111": "downtown",
    "02113": "north end",
    "02114": "west end",
    "02115": "fenway",
    "02116": "back bay",
    "02118": "south end",
    "02119": "roxbury",
    "02120": "mission hill",
    "02121": "dorchester",
    "02122": "dorchester",
    "02124": "dorchester",
    "02125": "dorchester",
    "02126": "mattapan",
    "02127": "south boston",
    "02128": "east boston",
    "02129": "charlestown",
    "02130": "jamaica plain",
    "02131": "roslindale",
    "02132": "west roxbury",
    "02134": "allston",
    "02135": "brighton",
    "02210": "seaport",
    "02215": "fenway",
  };

  // neighborhood → city
  const HOODS = {
    "southie": "boston",
    "south boston": "boston",
    "north end": "boston",
    "back bay": "boston",
    "fenway": "boston",
    "downtown": "boston",
    "allston": "boston",
    "brighton": "boston",
    "east boston": "boston",
    "eastie": "boston",
    "south end": "boston",
    "charlestown": "boston",
    "seaport": "boston",
    "jamaica plain": "boston",
    "roxbury": "boston",
  };

  let mappedCity = null;

  // ZIP → hood → city
  if (/^\d{5}$/.test(loc)) {
    const hood = ZIP_MAP[loc];
    if (hood) {
      mappedCity = HOODS[hood] || "boston";
    }
  }

  // neighborhood text
  if (!mappedCity) {
    for (const hood of Object.keys(HOODS)) {
      if (loc.includes(hood)) {
        mappedCity = HOODS[hood];
        break;
      }
    }
  }

  // if user just says "Boston", "Somerville", etc
  if (!mappedCity) mappedCity = loc || "boston";

  const filtered = LOCAL_SPOTS.filter(
    (spot) => spot.city.toLowerCase() === mappedCity
  );

  const spots = filtered.length ? filtered : LOCAL_SPOTS;

  return spots.map((spot) => {
    const approx = spot.approxPrice ?? 20;

    const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `${spot.name} ${spot.city}`
    )}`;

    const description = buildDescription(spot);

    return {
      id: `local-${spot.id}`,
      title: spot.name,
      start: null,
      where: spot.city,
      url: mapsUrl, // always maps link
      price: `$${approx}`,
      category: spot.category || "Local Spot",
      tags: spot.vibe || [],
      image: spot.image || null,
      description,
      source: "Reebs Local",
      _kind: spot.kind || "food",
      _approxPrice: approx,
      // coordinates for cluster + nearby logic
      lat: typeof spot.lat === "number" ? spot.lat : undefined,
      lng: typeof spot.lng === "number" ? spot.lng : undefined,
    };
  });
}

/* --------------------------------------
   LOCAL MUSEUMS → UNIFIED FORMAT
-------------------------------------- */

function getLocalMuseums(location = "Boston") {
  const loc = (location || "boston").toLowerCase();
  const museums = LOCAL_MUSEUMS.filter(
    (m) => m.city.toLowerCase() === loc || loc.includes(m.city.toLowerCase())
  );

  const list = museums.length ? museums : LOCAL_MUSEUMS;

  return list.map((m) => ({
    id: `museum-${m.id}`,
    title: m.name,
    where: m.city,
    url: m.url,
    price: `$${m.approxPrice}`,
    category: m.category || "Museum",
    tags: m.vibe || ["Art", "Museum"],
    description: m.description || `${m.category || "Museum"} · ${m.city}`,
    start: null,
    source: "Reebs Museums",
    _kind: "activity",
    _approxPrice: m.approxPrice ?? 25,
    lat: m.lat,
    lng: m.lng,
  }));
}

/* --------------------------------------
   EVENT SCORING
-------------------------------------- */

export function scoreEventForRole({
  event,
  role,
  normMood,
  prompt,
  age,
  recentlyUsedKeys = new Set(),
  userCity = "boston",
}) {
  let score = 0;

  const text = `${normMood} ${prompt || ""}`.toLowerCase();
  const eventTitle = (event.title || "").toLowerCase();
  const eventTagText = (event.tags || event.vibe || [])
    .join(" ")
    .toLowerCase();
  const eventText = `${eventTitle} ${eventTagText}`;

  // 1) Category alignment
  if ((ROLE_PREFERENCES[role] || []).includes(event.category)) score += 1.8;

  // 2) Source preferences
  if (event.source === "Reebs Local") {
    if (role === "Food" && event._kind === "food") score += 1.5;
    if (role === "Activity" && event._kind === "activity") score += 1.1;
    if (role === "Nightcap" && event._kind === "nightlife") score += 1.1;
  }

  if (event.source === "Reebs Museums") {
    if (role === "Activity") score += 2.1;
    if (normMood === "creative") score += 1.6;
    if (["chill", "romantic"].includes(normMood)) score += 1.0;
    if (normMood === "turnt") score -= 2.0;
  }

  if (event.source === "BostonCalendar") {
    score += 0.6;
    if (role === "Activity") score += 1.6;
    if (role === "Nightcap") score += 1.0;
    if ((event.tags || []).includes("Seasonal")) score += 1.7;
    if ((event.tags || []).includes("Free")) score += 2.0;
  }

  // 3) Mood tag alignment
  const moodTags = MOOD_TAGS[normMood] || [];
  const eventVibes = event.vibe || event.tags || [];

  if (eventVibes.length && moodTags.length) {
    const hasMatch = eventVibes.some((v) =>
      moodTags.some((mt) => v.toLowerCase().includes(mt.toLowerCase()))
    );
    if (hasMatch) score += 2.3;
  }

  // 4) Hard-coded vibe hints
  if (text.includes("brunch") && role === "Food") score += 1.2;
  if (text.includes("club") && role === "Nightcap") score += 1.2;

  // 5) Food-specific
  if (role === "Food") {
    const wants = getFoodMatches(prompt || "");
    for (const [label, keywords] of Object.entries(FOOD_KEYWORDS)) {
      if (!wants.has(label)) continue;
      if (keywords.some((k) => eventText.includes(k))) {
        score += 2.0;
      }
    }

    if (
      text.includes("cheap") ||
      text.includes("lowkey") ||
      text.includes("casual")
    ) {
      if (event._approxPrice <= 25) score += 0.8;
      if (event._approxPrice >= 60) score -= 0.8;
    }

    if (
      text.includes("nice") ||
      text.includes("fancy") ||
      text.includes("anniversary") ||
      text.includes("birthday dinner")
    ) {
      if (event._approxPrice >= 50) score += 0.8;
    }
  }

  // 6) City alignment
  if (event.where) {
    const eCity = event.where.toLowerCase();
    const uCity = userCity.toLowerCase();

    if (eCity === uCity) score += 1.0;
    else if (eCity.includes("boston") && uCity.includes("boston"))
      score += 0.4;
    else score -= 0.25;
  }

  // 7) Freshness (if we ever mark events with _fresh)
  if (event._fresh === 1) score += 0.2;

  // 8) Variety penalty
  const key = makeKey(event);
  if (recentlyUsedKeys.has(key)) score -= 4.0;

  // 9) Time-of-day tweaks
  if (event.start) {
    const d = new Date(event.start);
    const hour = d.getHours();
    if (role === "Nightcap" && hour >= 21) score += 1.0;
    if (
      role === "Food" &&
      text.includes("brunch") &&
      hour >= 10 &&
      hour <= 15
    )
      score += 0.7;
  } else {
    // timeless flexible things get a tiny bump
    score += 0.4;
  }

  // 10) Age filtering
  if (age && age < 21) {
    if (
      event.category === "Nightlife" ||
      event.category === "Bar" ||
      (eventVibes || []).some((t) => t.toLowerCase().includes("21"))
    ) {
      score -= 5;
    }
  }

  // 11) Ticketmaster slight boost for activities
if (event.source === "Ticketmaster") {
  score += 1.0; // baseline (same as BCal boost)
  if (role === "Activity") score += 1.8; // match Museum + BCal level
}


  // 12) Travel penalty (soft)
  if (typeof event._travelPenalty === "number") {
    score -= event._travelPenalty;
  }

  // 13) Randomness
  score += Math.random() * 1.2;

  return score;
}

export function pickBestForRole({
  role,
  candidates,
  usedIds,
  normMood,
  prompt,
  age,
  recentlyUsedKeys,
  userCity,
}) {
  const scored = candidates
    .filter((ev) => !usedIds.has(ev.id))
    .map((ev) => ({
      ev,
      score: scoreEventForRole({
        event: ev,
        role,
        normMood,
        prompt,
        age,
        recentlyUsedKeys,
        userCity,
      }),
    }))
    .sort((a, b) => b.score - a.score);

  if (scored.length === 0) return null;

  const TOP_N = 5;
  const slice = scored.slice(0, Math.min(TOP_N, scored.length));

  const weights = slice.map((s) => Math.max(s.score, 0.1));
  const total = weights.reduce((sum, w) => sum + w, 0);

  let r = Math.random() * total;
  for (let i = 0; i < slice.length; i++) {
    r -= weights[i];
    if (r <= 0) return slice[i].ev;
  }

  return slice[0].ev;
}

/* --------------------------------------
   TRAVEL-AWARE SMART PLAN
-------------------------------------- */

function computeTravelPenalty({ clusterId, baseClusterId, totalWindowHours }) {
  // ⭐ Skip travel penalty for Ticketmaster events (citywide + often no coords)
  if (clusterId === "ticketmaster") return 0;

  if (!clusterId || !baseClusterId || totalWindowHours == null) return 0;

  // Very rough heuristic: small window → stay tighter to base cluster.
  if (totalWindowHours <= 1.5) {
    // Very short window: strongly penalize leaving base cluster.
    return clusterId === baseClusterId ? 0 : 3.0;
  }

  if (totalWindowHours <= 3) {
    // Medium window: modest penalty.
    return clusterId === baseClusterId ? 0 : 1.5;
  }

  // Longer windows: very soft nudge.
  return clusterId === baseClusterId ? 0 : 0.5;
}



/* --------------------------------------
   ROLE ORDER LOGIC
   (Food → Activity → Nightcap variant)
-------------------------------------- */

function getDesiredRoles(normMood, prompt) {
  const text = `${normMood} ${prompt || ""}`.toLowerCase();

  // If user explicitly mentions "just food" etc, we could tweak; for now keep 3-step arc.
  let base = ["Food", "Activity", "Nightcap"];

  if (normMood === "romantic") {
    base = ["Food", "Activity", "Nightcap"];
  } else if (normMood === "turnt") {
    base = ["Food", "Nightcap", "Activity"];
  } else if (normMood === "creative") {
    base = ["Activity", "Food", "Nightcap"];
  } else if (normMood === "fun") {
    base = ["Activity", "Food", "Nightcap"];
  } else if (normMood === "chill") {
    base = ["Food", "Activity", "Nightcap"];
  }

  // If they mention “drinks then…” etc, you could bias Nightcap earlier – leaving base behavior for now.

  return base;
}

/* --------------------------------------
   BUILD SMART PLAN
-------------------------------------- */

export function buildSmartPlan({
  location,
  startTime,
  endTime,
  mood,
  prompt,
  age,
  budget,
  localEvents,
  ticketmasterEvents,
  bostonCalendarEvents,
  stops = 3,
}) {
  const normMood = normalizeMood(mood, prompt);
  const totalWindowHours = durationHours(startTime, endTime);
  const baseClusterId = inferBaseCluster(location);

  // 0) Merge candidates
  const allCandidates = shuffle([
    ...localEvents,
    ...ticketmasterEvents,
    ...bostonCalendarEvents,
  ]);

  let candidates = allCandidates;

  /* 1) TIME-WINDOW FILTERING (soft) */
  if (startTime && endTime) {
    const within = allCandidates.filter((ev) =>
      withinTimeWindow(ev.start, startTime, endTime)
    );
    if (within.length >= 8) {
      candidates = within;
    }
  }

  /* 2) CLUSTER ANNOTATION */
  const annotated = candidates.map((ev) => {
    const clusterId =
      ev.clusterId ||
      assignClusterForPlace(
        {
          city: ev.city,
          where: ev.where,
          lat: ev.lat,
          lng: ev.lng,
        },
        baseClusterId
      );

    return { ...ev, clusterId };
  });

  /* 3) CLUSTER FILTERING BASED ON WINDOW */
  const allowedClusters = getAllowedClustersForWindow(
    baseClusterId,
    totalWindowHours
  );

  let clusterFiltered = annotated;

  if (allowedClusters && allowedClusters.size > 0) {
    const filtered = annotated.filter((ev) => {
      if (!ev.clusterId) return true; // keep some flexible fallbacks
      return allowedClusters.has(ev.clusterId);
    });

    if (filtered.length >= 6) {
      clusterFiltered = filtered;
    }
  }

  // 4) Optional soft travel penalty per event (no hard filter)
  const withTravelPenalty = clusterFiltered.map((ev) => ({
    ...ev,
    _travelPenalty: computeTravelPenalty({
      clusterId: ev.clusterId,
      baseClusterId,
      totalWindowHours,
    }),
  }));

  // 5) Over-filter fallback
  const MIN_POOL = Math.max(8, stops * 2);
  if (withTravelPenalty.length < MIN_POOL) {
    candidates = shuffle(annotated);
  } else {
    candidates = shuffle(withTravelPenalty);
  }

  /* 6) ROLE ORDER + PICKING */
  const desiredRoles = getDesiredRoles(normMood, prompt);

  const usedIds = new Set();
  const segments = [];
  const recentlyUsedKeys = new Set();

  for (const role of desiredRoles) {
    if (segments.length >= stops) break;

    const ev = pickBestForRole({
      role,
      candidates,
      usedIds,
      normMood,
      prompt,
      age,
      recentlyUsedKeys,
      userCity: location,
    });

    if (!ev) continue;

    const dup = segments.some(
      (s) => s.title.trim().toLowerCase() === ev.title.trim().toLowerCase()
    );
    if (dup) continue;

    usedIds.add(ev.id);
    recentlyUsedKeys.add(makeKey(ev));

    segments.push({
      role,
      title: ev.title,
      where: ev.where,
      url: ev.url,
      price: ev.price,
      category: ev.category,
      description: ev.description || buildDescription(ev),
      _tags: ev.tags || ev.vibe || [],
      source: ev.source,
    });
  }

  /* 7) FALLBACK IF NOTHING FOUND */
  if (segments.length === 0 && localEvents.length) {
    const fallback = shuffle(localEvents).slice(0, Math.min(2, stops));
    fallback.forEach((ev, i) => {
      segments.push({
        role: i === 0 ? "Food" : "Activity",
        title: ev.title,
        where: ev.where,
        url: ev.url,
        price: ev.price,
        category: ev.category,
        description: ev.description || buildDescription(ev),
        _tags: ev.tags || ev.vibe || [],
        source: ev.source,
      });
    });
  }

  /* 8) PRICE ESTIMATE + TITLE */
  const estimatedTotal = segments.reduce((sum, s) => {
    const m = s.price && s.price.toString().match(/\$(\d+)/);
    return sum + (m ? Number(m[1]) : 25);
  }, 0);

  // Safe budget: number or null, but NEVER "undefined" string
  let safeBudget = null;
  if (budget !== undefined && budget !== null && budget !== "") {
    const num = safeNumber(budget, budget);
    safeBudget = Number.isNaN(num) ? null : num;
  }

  let titlePrefix;

  // If *no* mood and *no* free-text, use "Today's Moves in X"
  if (!mood && !prompt) {
    titlePrefix = `Today's Moves in ${location}`;
  } else {
    // Mood-specific titles
    if (normMood === "romantic") titlePrefix = "Romantic Night Out";
    else if (normMood === "turnt") titlePrefix = "Turnt Night in the City";
    else if (normMood === "creative") titlePrefix = "Creative Day Out";
    else if (normMood === "fun") titlePrefix = "Fun Day Out";
    else if (normMood === "chill") titlePrefix = "Chill Day Out";
    else titlePrefix = `Smart Plan in ${location}`;
  }

  const budgetLabel =
    safeBudget !== null ? ` · Under $${safeBudget}` : "";

  const timeWindowLabel =
    startTime && endTime ? `${startTime} → ${endTime}` : "Flexible";

  return {
    title: `${titlePrefix}${budgetLabel}`,
    budget: safeBudget,
    estimatedTotal,
    timeWindowLabel,
    mood: mood || (prompt ? "Based on your vibe" : "Chill + Social"),
    estimatedWalk: 10 + Math.floor(Math.random() * 15),
    segments,
  };
}

/* --------------------------------------
   NARRATIVE BUILDER
-------------------------------------- */

function sentenceCase(str) {
  if (!str) return "";
  const s = String(str).trim();
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function buildPlanNarrative(plan, { mood, prompt, location, age, tone }) {
  if (!plan || !Array.isArray(plan.segments) || plan.segments.length === 0)
    return "I scoped the neighborhood but didn’t find enough to stitch together a full run — try widening the time, changing the location, or tweaking the vibe and I’ll pull more options.";

  const loc = location || "Boston";
  const normMood = normalizeMood(mood, prompt);

  const vibeLabel =
    normMood === "romantic"
      ? "soft, romantic energy"
      : normMood === "turnt"
      ? "pulsing, high-energy vibes"
      : normMood === "creative"
      ? "an artsy, curious arc"
      : normMood === "fun"
      ? "playful, upbeat moments"
      : "an easygoing, neighborhood-forward run";

  const timeLabel = plan.timeWindowLabel || "flexible";
  const budgetLine =
    plan.estimatedTotal && plan.budget != null
      ? `It’s roughly $${plan.estimatedTotal} against your ~$${plan.budget} budget.`
      : "";

  const renderStop = (s) => {
    const title = sentenceCase(s.title);
    const where = s.where ? `in ${s.where}` : "";
    const shortDesc = s.description?.replace(/\s+/g, " ").trim() || "";

    if (s.role === "Food")
      return `${title} ${where} — a comfortable anchor to meet, share plates, and set the night’s tone${
        shortDesc ? `: ${shortDesc}` : "."
      }`;
    if (s.role === "Activity")
      return `${title} ${where} — the main move where something memorable happens${
        shortDesc ? `: ${shortDesc}` : "."
      }`;

    return `${title} ${where} — a mellow spot to close things out with drinks and conversation${
      shortDesc ? `: ${shortDesc}` : "."
    }`;
  };

  const segs = plan.segments;
  const start = segs.find((s) => s.role === "Food") || segs[0];
  const main =
    segs.find((s) => s.role === "Activity" && s !== start) ||
    segs.find((s) => s !== start);
  const night =
    segs.find((s) => s.role === "Nightcap" && s !== start && s !== main) ||
    null;

  const opening = `Tonight in ${loc}, I pulled together ${vibeLabel} for ${timeLabel}. ${budgetLine}`.trim();

  const pieces = [];
  if (start) pieces.push(`Start at ${renderStop(start)}`);
  if (main) pieces.push(`Then, move on to ${renderStop(main)}`);
  if (night) pieces.push(`If you’re still going, wind down at ${renderStop(night)}`);

  const flow = pieces.join(" ");

  const personalization = prompt
    ? `I tuned these picks to your note: “${prompt.trim()}.”`
    : "";
  const youthNote = age && age < 21 ? `I avoided 21+ spots where possible.` : "";
  const cta = `Think of this like a local’s loose script — swap a stop or drop in something from “Other things” and I’ll retell the plan so it reads like it always belonged there.`;

  const p1 = `${opening} ${flow}`.trim();
  const p2 = [personalization, youthNote, cta].filter(Boolean).join(" ");

  return p2 ? `${p1}\n\n${p2}` : p1;
}

/* --------------------------------------
   DEDUPE + ESTIMATED TOTAL
-------------------------------------- */

function dedupeEvents(list) {
  const seenTitles = new Set();
  const seenIds = new Set();
  const clean = [];

  for (const ev of list) {
    const titleKey = ev.title?.trim().toLowerCase() || "";
    const idKey = ev.id;

    if (seenIds.has(idKey)) continue;
    if (seenTitles.has(titleKey)) continue;

    seenIds.add(idKey);
    seenTitles.add(titleKey);
    clean.push(ev);
  }
  return clean;
}

function computeEstimatedTotalFromSegments(segments = []) {
  return segments.reduce((sum, s) => {
    const m = s.price && s.price.toString().match(/\$(\d+)/);
    return sum + (m ? Number(m[1]) : 25);
  }, 0);
}

/* --------------------------------------
   NATURAL LANGUAGE DATE RESOLVER
-------------------------------------- */

function resolvePlanDateFromPrompt(prompt) {
  const now = new Date();
  if (!prompt || typeof prompt !== "string") return now;

  const text = prompt.toLowerCase();

  if (text.includes("today") || text.includes("tonight")) return now;

  if (text.includes("tomorrow")) {
    const d = new Date(now);
    d.setDate(d.getDate() + 1);
    return d;
  }

  if (text.includes("weekend")) {
    const d = new Date(now);
    const day = now.getDay();
    let daysAhead = (5 - day + 7) % 7;
    if (daysAhead === 0) daysAhead = 7;
    d.setDate(now.getDate() + daysAhead);
    return d;
  }

  const weekdays = [
    "sunday",
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
  ];
  let targetDow = null;
  weekdays.forEach((name, idx) => {
    if (text.includes(name)) targetDow = idx;
  });
  if (targetDow !== null) {
    const d = new Date(now);
    const todayDow = now.getDay();
    let daysAhead = (targetDow - todayDow + 7) % 7;
    if (daysAhead === 0) daysAhead = 7;
    d.setDate(now.getDate() + daysAhead);
    return d;
  }

  const mdMatch = text.match(/(\d{1,2})[\/\-](\d{1,2})(?:[\/\-](\d{2,4}))?/);
  if (mdMatch) {
    let month = parseInt(mdMatch[1], 10) - 1;
    let day = parseInt(mdMatch[2], 10);
    let year = mdMatch[3] ? parseInt(mdMatch[3], 10) : now.getFullYear();
    if (year < 100) year += 2000;
    let d = new Date(year, month, day);
    if (d < now) d = new Date(year + 1, month, day);
    return d;
  }

  const monthNames = {
    january: 0,
    february: 1,
    march: 2,
    april: 3,
    may: 4,
    june: 5,
    july: 6,
    august: 7,
    september: 8,
    october: 9,
    november: 10,
    december: 11,
  };
  const monthRegex = new RegExp(
    `\\b(${Object.keys(monthNames).join(
      "|"
    )})\\s+(\\d{1,2})(?:,\\s*(\\d{4}))?`,
    "i"
  );
  const mMatch = text.match(monthRegex);
  if (mMatch) {
    const month = monthNames[mMatch[1].toLowerCase()];
    const day = parseInt(mMatch[2], 10);
    let year = mMatch[3] ? parseInt(mMatch[3], 10) : now.getFullYear();
    let d = new Date(year, month, day);
    if (d < now) d = new Date(year + 1, month, day);
    return d;
  }

  return now;
}

/* --------------------------------------
   API: EVENTS
-------------------------------------- */

app.get("/api/events/upcoming", async (req, res) => {
  const location = req.query.location || "Boston";

  const [tm, patch] = await Promise.all([
    getTicketmasterEvents(location),
    getPatchEvents(location),
  ]);

  res.json({
    total: tm.length + (patch?.length || 0),
    ticketmaster: tm.length,
    patch: patch?.length || 0,
    events: [...tm, ...(patch || [])],
  });
});

/* --------------------------------------
   API: PLACES
-------------------------------------- */

app.get("/api/places", (req, res) => {
  const { location = "Boston", kind, category, limit } = req.query;

  let spots = getLocalEventsForLocation(location);

  if (kind) spots = spots.filter((s) => s._kind === kind.toLowerCase());
  if (category)
    spots = spots.filter(
      (s) => (s.category || "").toLowerCase() === category.toLowerCase()
    );

  const n = parseInt(limit, 10);
  if (!isNaN(n) && n > 0) spots = spots.slice(0, n);

  res.json({
    ok: true,
    location,
    total: spots.length,
    spots,
  });
});

/* --------------------------------------
   API: NEARBY PLACES (right-now mode)
   GET /api/places/nearby?lat=...&lng=...[&kind=food|activity|nightlife][&limit=20]
-------------------------------------- */

app.get("/api/places/nearby", (req, res) => {
  const { lat, lng, kind, limit } = req.query;

  const userLat = Number(lat);
  const userLng = Number(lng);

  if (Number.isNaN(userLat) || Number.isNaN(userLng)) {
    return res.status(400).json({
      error: "lat and lng query params are required and must be numbers",
    });
  }

  let spots = LOCAL_SPOTS.filter(
    (spot) => typeof spot.lat === "number" && typeof spot.lng === "number"
  );

  if (kind) {
    const kindLower = kind.toLowerCase();
    spots = spots.filter((s) => (s.kind || "").toLowerCase() === kindLower);
  }

  const withDistance = spots.map((spot) => ({
    ...spot,
    distanceMiles: haversineMiles(userLat, userLng, spot.lat, spot.lng),
  }));

  withDistance.sort((a, b) => a.distanceMiles - b.distanceMiles);

  const n = parseInt(limit, 10);
  const sliced =
    !Number.isNaN(n) && n > 0
      ? withDistance.slice(0, n)
      : withDistance.slice(0, 30);

  res.json({
    ok: true,
    total: sliced.length,
    spots: sliced,
  });
});

/* --------------------------------------
   API: SMART PLAN
-------------------------------------- */

app.post("/api/plan", async (req, res) => {
  const {
    location = "Boston",
    budget,
    startTime,
    endTime,
    mood,
    prompt,
    age,
    otherItems = null,
    tone = "urban-concierge",
  } = req.body || {};

  const tmRaw = await getTicketmasterEvents(location);
  const localsRaw = getLocalEventsForLocation(location);
  const museumsRaw = getLocalMuseums(location);

  let planDate = resolvePlanDateFromPrompt(prompt);
  console.log(
    "📅 /api/plan date:",
    planDate.toISOString().split("T")[0],
    "location:",
    location
  );

  const rawBCal = await getBostonCalendarEvents(planDate);
  const mappedBCal = (rawBCal || [])
    .map(mapBostonCalendarToEvent)
    .filter(Boolean);

  const otherIdOrTitleSet = new Set();
  if (Array.isArray(otherItems)) {
    for (const it of otherItems) {
      if (it.id) otherIdOrTitleSet.add(it.id);
      else if (it.title && it.where)
        otherIdOrTitleSet.add(`${it.title}|${it.where}`);
      else if (it.title) otherIdOrTitleSet.add(it.title);
    }
  }

  const filterOutOther = (list) =>
    list.filter((ev) => {
      if (!ev) return false;
      if (ev.id && otherIdOrTitleSet.has(ev.id)) return false;
      const k = `${ev.title}|${ev.where}`;
      if (otherIdOrTitleSet.has(k)) return false;
      if (otherIdOrTitleSet.has(ev.title)) return false;
      return true;
    });

  const tm = filterOutOther(tmRaw);
  const locals = filterOutOther(localsRaw);
  const museums = filterOutOther(museumsRaw);
  const bcal = filterOutOther(mappedBCal);

  const localPlusMuseums = [...locals, ...museums];

  const plan = buildSmartPlan({
    budget,
    startTime,
    endTime,
    mood,
    prompt,
    ticketmasterEvents: tm,
    localEvents: localPlusMuseums,
    bostonCalendarEvents: bcal,
    age,
    location,
  });

  const narrative = buildPlanNarrative(plan, {
    mood,
    prompt,
    location,
    age,
    tone,
  });

  const enrichedPlan = {
    ...plan,
    narrative,
    planDate: planDate.toISOString().split("T")[0],
  };

  let events = [];
  if (Array.isArray(otherItems) && otherItems.length > 0) {
    events = dedupeEvents(otherItems).slice(0, 8);
  } else {
    let combined = dedupeEvents([...tmRaw, ...localPlusMuseums, ...mappedBCal]);
    if (combined.length === 0)
      combined = [...tmRaw, ...localPlusMuseums, ...mappedBCal];
    combined = shuffle(combined);

    const MIN_OTHER = 4;
    const MAX_OTHER = 6;
    const count =
      Math.floor(Math.random() * (MAX_OTHER - MIN_OTHER + 1)) + MIN_OTHER;

    events = combined.slice(0, Math.min(count, combined.length));
  }

  res.json({ plan: enrichedPlan, events });
});

/* --------------------------------------
   API: SWAP
-------------------------------------- */

app.post("/api/plan/swap", async (req, res) => {
  const {
    location = "Boston",
    role,
    mood,
    prompt,
    age,
    usedKeys = [],
    currentPlan,
    replaceIndex = null,
    otherItems = null,
    tone = "urban-concierge",
  } = req.body || {};

  if (!role)
    return res
      .status(400)
      .json({ error: "Missing role (Food, Activity, Nightcap)" });

  let effectiveOtherItems = Array.isArray(otherItems)
    ? otherItems
    : currentPlan?.events || [];

  const tmRaw = await getTicketmasterEvents(location);
  const localsRaw = getLocalEventsForLocation(location);
  const museumsRaw = getLocalMuseums(location);

  let planDate;
  if (currentPlan?.planDate) {
    const [y, m, d] = currentPlan.planDate.split("-").map(Number);
    planDate = new Date(y, m - 1, d);
    console.log(
      "📅 /api/plan/swap using stored planDate:",
      currentPlan.planDate,
      "location:",
      location
    );
  } else {
    planDate = resolvePlanDateFromPrompt(prompt);
    console.log(
      "📅 /api/plan/swap resolved planDate:",
      planDate.toISOString().split("T")[0],
      "location:",
      location
    );
  }

  const rawBCal = await getBostonCalendarEvents(planDate);
  const mappedBCal = (rawBCal || [])
    .map(mapBostonCalendarToEvent)
    .filter(Boolean);

  const otherIdOrTitleSet = new Set();
  if (Array.isArray(effectiveOtherItems)) {
    for (const it of effectiveOtherItems) {
      if (it.id) otherIdOrTitleSet.add(it.id);
      else if (it.title && it.where)
        otherIdOrTitleSet.add(`${it.title}|${it.where}`);
      else if (it.title) otherIdOrTitleSet.add(it.title);
    }
  }

  const filterOutOther = (list) =>
    list.filter((ev) => {
      if (!ev) return false;
      if (ev.id && otherIdOrTitleSet.has(ev.id)) return false;
      const k = `${ev.title}|${ev.where}`;
      if (otherIdOrTitleSet.has(k)) return false;
      if (otherIdOrTitleSet.has(ev.title)) return false;
      return true;
    });

  const tm = filterOutOther(tmRaw);
  const locals = filterOutOther(localsRaw);
  const museums = filterOutOther(museumsRaw);
  const bcal = filterOutOther(mappedBCal);

  const allCandidates = [...locals, ...museums, ...tm, ...bcal];
  const candidates = shuffle(allCandidates);

  const usedSet = new Set(usedKeys);

  const newPick = pickBestForRole({
    role,
    candidates,
    usedIds: new Set(),
    normMood: normalizeMood(mood, prompt),
    prompt,
    age,
    recentlyUsedKeys: usedSet,
    userCity: location,
  });

  if (!newPick) return res.json({ replacement: null });

  const replacement = {
    ...newPick,
    description: newPick.description || buildDescription(newPick),
  };

  let updatedPlan = null;
  let updatedNarrative = null;

  try {
    if (currentPlan && Array.isArray(currentPlan.segments)) {
      const segmentsCopy = currentPlan.segments.map((s) => ({ ...s }));
      let replaced = false;

      if (
        typeof replaceIndex === "number" &&
        replaceIndex >= 0 &&
        replaceIndex < segmentsCopy.length
      ) {
        segmentsCopy[replaceIndex] = {
          role,
          title: replacement.title,
          where: replacement.where,
          url: replacement.url,
          price: replacement.price,
          category:
            replacement.category || segmentsCopy[replaceIndex].category,
          description:
            replacement.description || buildDescription(replacement),
          _tags: replacement.tags || replacement.vibe || [],
          source: replacement.source,
        };
        replaced = true;
      } else {
        for (let i = 0; i < segmentsCopy.length; i++) {
          if (segmentsCopy[i].role === role) {
            segmentsCopy[i] = {
              role,
              title: replacement.title,
              where: replacement.where,
              url: replacement.url,
              price: replacement.price,
              category:
                replacement.category || segmentsCopy[i].category,
              description:
                replacement.description || buildDescription(replacement),
              _tags: replacement.tags || replacement.vibe || [],
              source: replacement.source,
            };
            replaced = true;
            break;
          }
        }
      }

      if (!replaced) {
        const newSeg = {
          role,
          title: replacement.title,
          where: replacement.where,
          url: replacement.url,
          price: replacement.price,
          category: replacement.category || role,
          description:
            replacement.description || buildDescription(replacement),
          _tags: replacement.tags || replacement.vibe || [],
          source: replacement.source || "Manual",
        };

        if (segmentsCopy.length < 3) segmentsCopy.push(newSeg);
        else segmentsCopy[segmentsCopy.length - 1] = newSeg;
      }

      const rebuiltPlan = {
        ...currentPlan,
        segments: segmentsCopy,
        estimatedTotal: computeEstimatedTotalFromSegments(segmentsCopy),
      };

      updatedPlan = rebuiltPlan;
      updatedNarrative = buildPlanNarrative(rebuiltPlan, {
        mood,
        prompt,
        location,
        age,
        tone,
      });
    }
  } catch (e) {
    console.error("Error rebuilding narrative on swap:", e);
  }

  return res.json({
    replacement,
    plan: updatedPlan,
    narrative: updatedNarrative,
  });
});

/* --------------------------------------
   API: ADD SPECIFIC ITEM
-------------------------------------- */

app.post("/api/plan/add", async (req, res) => {
  const {
    location = "Boston",
    role,
    mood,
    prompt,
    age,
    currentPlan = null,
    item = null,
    tone = "urban-concierge",
  } = req.body || {};

  if (!role || !currentPlan || !Array.isArray(currentPlan.segments) || !item) {
    return res
      .status(400)
      .json({ error: "Missing role, currentPlan.segments, or item" });
  }

  try {
    const segmentsCopy = currentPlan.segments.map((s) => ({ ...s }));
    let replaced = false;

    for (let i = 0; i < segmentsCopy.length; i++) {
      if (segmentsCopy[i].role === role) {
        segmentsCopy[i] = {
          role,
          title: item.title,
          where: item.where,
          url: item.url,
          price: item.price,
          category: item.category || segmentsCopy[i].category || role,
          description: item.description || buildDescription(item),
          _tags: item.tags || item.vibe || [],
          source: item.source || segmentsCopy[i].source || "Manual",
        };
        replaced = true;
        break;
      }
    }

    if (!replaced) {
      const newSeg = {
        role,
        title: item.title,
        where: item.where,
        url: item.url,
        price: item.price,
        category: item.category || role,
        description: item.description || buildDescription(item),
        _tags: item.tags || item.vibe || [],
        source: item.source || "Manual",
      };

      if (segmentsCopy.length < 3) segmentsCopy.push(newSeg);
      else segmentsCopy[segmentsCopy.length - 1] = newSeg;
    }

    const rebuiltPlan = {
      ...currentPlan,
      segments: segmentsCopy,
      estimatedTotal: computeEstimatedTotalFromSegments(segmentsCopy),
    };

    const narrative = buildPlanNarrative(rebuiltPlan, {
      mood,
      prompt,
      location,
      age,
      tone,
    });

    return res.json({ plan: rebuiltPlan, narrative });
  } catch (err) {
    console.error("Error in /api/plan/add:", err);
    return res.status(500).json({ error: "Internal error in /api/plan/add" });
  }
});

/* --------------------------------------
   START SERVER
-------------------------------------- */

const PORT = process.env.PORT || 5176;

app.listen(PORT, () => {
  console.log(`🚀 Reebs server listening on http://localhost:${PORT}`);
});
