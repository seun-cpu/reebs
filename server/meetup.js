// server/index.js
import express from "express";
import cors from "cors";
import fetch from "node-fetch";
import dotenv from "dotenv";
dotenv.config();

// Scrapers
import { getPatchEvents } from "./patch.js";
import { getMeetupEvents } from "./meetup.js";

/* --------------------------------------
   ENV CHECK
-------------------------------------- */
console.log("🧩 ENV loaded:", {
  TM_KEY: !!process.env.TM_KEY,
  PORT: process.env.PORT,
});

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5176;

/* --------------------------------------
   TICKETMASTER: Boston events only
-------------------------------------- */
async function getTicketmasterEvents() {
  let page = 0;
  let totalPages = 1;
  let events = [];

  try {
    while (page < totalPages) {
      const url = `https://app.ticketmaster.com/discovery/v2/events.json?apikey=${process.env.TM_KEY}&city=Boston&size=200&page=${page}&sort=date,asc`;

      console.log(`🎟 TM URL: ${url}`);

      const res = await fetch(url);
      const data = await res.json();

      if (!data._embedded?.events) break;

      events.push(...data._embedded.events);
      totalPages = data.page.totalPages;
      page++;
    }

    return events.map((ev) => {
      const venue = ev._embedded?.venues?.[0];
      const segment = ev.classifications?.[0]?.segment?.name || "Event";
      const genre = ev.classifications?.[0]?.genre?.name || null;
      const subGenre = ev.classifications?.[0]?.subGenre?.name || null;
      const tags = [segment, genre, subGenre].filter(Boolean);

      let price = "Unknown";
      const priceRange = ev.priceRanges?.[0];
      if (priceRange) {
        price =
          priceRange.min === priceRange.max
            ? `$${priceRange.min}`
            : `$${priceRange.min} - $${priceRange.max}`;
      }

      return {
        id: ev.id,
        title: ev.name,
        start: ev.dates?.start?.dateTime || ev.dates?.start?.localDate,
        where: venue?.name || venue?.city?.name || "Boston",
        url: ev.url,
        price,
        category: segment,
        tags,
        image: ev.images?.[0]?.url || null,
        source: "Ticketmaster",
      };
    });
  } catch (err) {
    console.error("❌ Ticketmaster error:", err.message);
    return [];
  }
}

/* --------------------------------------
   MASTER ENDPOINT
-------------------------------------- */
app.get("/api/events/upcoming", async (req, res) => {
  console.log(`\n📍 Fetching events for: Boston`);

  const [tm, patch, meetup] = await Promise.all([
    getTicketmasterEvents(),
    getPatchEvents("Boston"),
    getMeetupEvents("Boston"),
  ]);

  const all = [...tm, ...patch, ...meetup];

  res.json({
    total: all.length,
    ticketmaster: tm.length,
    patch: patch.length,
    meetup: meetup.length,
    events: all,
  });
});

/* --------------------------------------
   START SERVER
-------------------------------------- */
app.listen(PORT, () => {
  console.log(`🚀 Reebs API running at http://localhost:${PORT}`);
});
