// server.js — Reebs backend (Ticketmaster + Eventbrite)
import express from "express";
import cors from "cors";
import fetch from "node-fetch";
import dotenv from "dotenv";
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5174;

// ---- Helpers ----
function todayUtcWindow() {
  const tz = "America/New_York";
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");

  const start = `${y}-${m}-${d}T00:00:00Z`;
  const end   = `${y}-${m}-${d}T23:59:59Z`;

  return { startUtc: start, endUtc: end };
}


// ---- Ticketmaster route ----
function normalizeTM(ev) {
  const venue = ev._embedded?.venues?.[0];
  const dt = ev.dates?.start?.dateTime ? new Date(ev.dates.start.dateTime) : null;
  return {
    id: ev.id,
    title: ev.name || "Ticketmaster Event",
    category: ev.classifications?.[0]?.segment?.name || "Events",
    price: ev.priceRanges?.[0]?.min || 0,
    start: dt
      ? new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", hour12: false }).format(dt)
      : "—",
    minAge: 0,
    where: venue?.name || venue?.city?.name || "Boston",
    url: ev.url,
    source: "Ticketmaster",
  };
}

app.get("/api/ticketmaster/today", async (req, res) => {
  try {
    const key = process.env.TM_KEY;
    if (!key) return res.json({ events: [] });

    const { startUtc, endUtc } = todayUtcWindow();
    const qs = new URLSearchParams({
      city: "Boston",
      startDateTime: startUtc,
      endDateTime: endUtc,
      sort: "date,asc",
      size: "50",
      apikey: key,
    });

    const r = await fetch(`https://app.ticketmaster.com/discovery/v2/events.json?${qs}`);
    if (!r.ok) {
      const text = await r.text();
      return res.status(r.status).json({ error: "Ticketmaster error", details: text });
    }
    const data = await r.json();
    const list = data?._embedded?.events || [];
    res.json({ events: list.map(normalizeTM) });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "TM proxy failure", details: String(e) });
  }
});

// ---- Eventbrite route (graceful if no access) ----
app.get("/api/eventbrite/today", async (req, res) => {
  try {
    const token = process.env.EVENTBRITE_TOKEN;
    if (!token) return res.json({ events: [] });

    const now = new Date();
    const end = new Date(); end.setHours(23, 59, 59, 999);

    const qs = new URLSearchParams({
      "location.address": "Boston",
      "start_date.range_start": now.toISOString(),
      "start_date.range_end": end.toISOString(),
      "expand": "venue,organizer",
      "page": "1",
      "sort_by": "date",
    });

    const r = await fetch(`https://www.eventbriteapi.com/v3/events/search/?${qs}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (r.status === 404) return res.json({ events: [] }); // no public search access
    if (!r.ok) {
      const text = await r.text();
      return res.status(r.status).json({ error: "Eventbrite error", details: text });
    }

    const data = await r.json();
    const events = (data.events || []).map(ev => ({
      id: ev.id,
      title: ev.name?.text || "Eventbrite Event",
      where: ev.venue?.name || ev.venue?.address?.city || "Boston",
      url: ev.url,
      source: "Eventbrite",
      price: 0,
      start: ev?.start?.local ? new Date(ev.start.local).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false }) : "—",
      minAge: 0,
      category: "Events",
    }));

    res.json({ events });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "EB proxy failure", details: String(err) });
  }
});

// ---- Health check root ----
app.get("/", (_req, res) => {
  res.send("Reebs API is running");
});

// ---- Start server (KEEP THIS AT THE BOTTOM, after routes) ----
app.listen(PORT, () => {
  console.log(`✅ API server running on http://localhost:${PORT}`);
});
SG_CLIENT_ID=PASTE_YOUR_SEATGEEK_CLIENT_ID
// --- SeatGeek: today's events in Boston ---
function todayYMD() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function normalizeSG(ev) {
  const venue = ev.venue || {};
  const dt = ev.datetime_local ? new Date(ev.datetime_local) : null;
  const price =
    (ev.stats && (ev.stats.lowest_price || ev.stats.average_price)) || 0;

  return {
    id: String(ev.id),
    title: ev.title || ev.short_title || "SeatGeek Event",
    category: (ev.type && ev.type[0].toUpperCase() + ev.type.slice(1)) || "Events",
    price,
    start: dt
      ? new Intl.DateTimeFormat("en-US", { hour: "2-digit", minute: "2-digit", hour12: false }).format(dt)
      : "—",
    minAge: 0,
    where: venue.name || venue.city || "Boston",
    url: ev.url,
    source: "SeatGeek",
  };
}

app.get("/api/seatgeek/today", async (req, res) => {
  try {
    const cid = process.env.SG_CLIENT_ID;
    if (!cid) return res.json({ events: [] });

    const ymd = todayYMD();
    // SeatGeek supports datetime filters; we'll bound to today
    const qs = new URLSearchParams({
      "venue.city": "Boston",
      "datetime_utc.gte": `${ymd}T00:00:00Z`,
      "datetime_utc.lte": `${ymd}T23:59:59Z`,
      "per_page": "50",
      "client_id": cid,
    });

    const r = await fetch(`https://api.seatgeek.com/2/events?${qs}`);
    if (!r.ok) return res.status(r.status).json({ error: "SeatGeek error", details: await r.text() });

    const data = await r.json();
    const list = data.events || [];
    res.json({ events: list.map(normalizeSG) });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "SG proxy failure", details: String(e) });
  }
});
YELP_KEY=X3aCAzP0R0CoZ91_aAKhnsaHcO0rOu2p9RVkJf4h9suy1YxFjoDFFGB0ihSaDNC5AliS61eJ9wQH8bECEVs8_yqiX9Gv8NEKxTNZ-RiWDoHXCNWIHTmd-OxWxHEGaXYx
// --- Yelp: places in Boston (open now) ---
function yelpPriceToNumber(price) {
  // "$"=1 → approx $10, "$$"=2 → $20, "$$$"=3 → $30, "$$$$"=4 → $40 (rough heuristic)
  if (!price) return 0;
  return price.length * 10;
}

app.get("/api/yelp/search", async (req, res) => {
  try {
    const key = process.env.YELP_KEY;
    if (!key) return res.json({ places: [] });

    // You can adjust categories (comma-separated):
    // restaurants, bars, danceclubs, hookah_bars, comedyclubs, musicvenues, theaters
    const categories = req.query.categories || "restaurants,bars,hookah_bars,comedyclubs,nightlife,venues";
    const qs = new URLSearchParams({
      location: "Boston, MA",
      categories,
      open_now: "true",
      limit: "50",
      sort_by: "best_match",
    });

    const r = await fetch(`https://api.yelp.com/v3/businesses/search?${qs}`, {
      headers: { Authorization: `Bearer ${key}` },
    });

    if (!r.ok) return res.status(r.status).json({ error: "Yelp error", details: await r.text() });

    const data = await r.json();
    const places = (data.businesses || []).map(b => ({
      id: b.id,
      title: b.name,
      category: (b.categories?.[0]?.title) || "Place",
      price: yelpPriceToNumber(b.price), // rough $ → number
      start: "—", // it's a place, not scheduled
      minAge: 0,
      where: b.location?.city ? `${b.location.city}` : "Boston",
      url: b.url,
      source: "Yelp",
    }));

    res.json({ places });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Yelp proxy failure", details: String(e) });
  }
});
