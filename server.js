// server.js — Reebs backend (TM + EB + SG + Yelp) with ?location=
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
  // Ticketmaster wants UTC with Z
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return { startUtc: `${y}-${m}-${d}T00:00:00Z`, endUtc: `${y}-${m}-${d}T23:59:59Z` };
}
function todayYMD() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// Geocode a ZIP or address using Nominatim (OpenStreetMap)
async function geocodeLocation(q) {
  try {
    if (!q) return null;
    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q)}`;
    const r = await fetch(url, { headers: { 'User-Agent': 'reebs-app/1.0 (email@example.com)' } });
    if (!r.ok) return null;
    const list = await r.json();
    if (!Array.isArray(list) || list.length === 0) return null;
    const item = list[0];
    return { lat: Number(item.lat), lon: Number(item.lon) };
  } catch (err) {
    console.error('geocode error', err);
    return null;
  }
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
    const rawLocation = (req.query.location || "Boston").trim();
    const location = rawLocation;
    const { startUtc, endUtc } = todayUtcWindow();

    const qs = new URLSearchParams({
      startDateTime: startUtc,
      endDateTime: endUtc,
      sort: "date,asc",
      size: "50",
      apikey: key,
    });

    // If the provided location looks like a US ZIP code, use postalCode param
    if (/^\d{5}(-\d{4})?$/.test(location)) {
      qs.set('postalCode', location);
      // helpful hint to Ticketmaster: restrict to US for postal codes
      qs.set('countryCode', 'US');
    } else {
      qs.set('city', location);
    }
    const isZip = /^\d{5}(-\d{4})?$/.test(location);
    let geo = null;
    if (isZip) {
      geo = await geocodeLocation(location);
    } else {
      // also try geocoding city names for better precision
      geo = await geocodeLocation(location);
    }

    if (geo && geo.lat && geo.lon) {
      // Ticketmaster accepts latlong as 'lat,long' and optional radius
      qs.set('latlong', `${geo.lat},${geo.lon}`);
      qs.set('radius', req.query.radius || '10');
      qs.set('unit', 'miles');
    } else if (isZip) {
      qs.set('postalCode', location);
      qs.set('countryCode', 'US');
    } else {
      qs.set('city', location);
    }

    const r = await fetch(`https://app.ticketmaster.com/discovery/v2/events.json?${qs}`);
    if (!r.ok) {
      const txt = await r.text();
      console.error('Ticketmaster HTTP error', r.status, txt.slice(0, 400));
      return res.status(r.status).json({ error: "Ticketmaster error", details: txt });
    }
    const data = await r.json();
    let list = data?._embedded?.events || [];

    // If no events for the strict query, try a forgiving retry: expand to next 48 hours and increase size
    if ((!list || list.length === 0) && !req.query._retried) {
      try {
        const retryStart = startUtc;
        const retryEndDate = new Date();
        retryEndDate.setDate(retryEndDate.getDate() + 2);
        const retryEnd = `${retryEndDate.getFullYear()}-${String(retryEndDate.getMonth()+1).padStart(2,'0')}-${String(retryEndDate.getDate()).padStart(2,'0')}T23:59:59Z`;
        qs.set('endDateTime', retryEnd);
        qs.set('size', '200');
        // add a marker so we don't loop
        const retryUrl = `https://app.ticketmaster.com/discovery/v2/events.json?${qs.toString()}&__retry=1`;
        console.log('Ticketmaster retry URL', retryUrl.slice(0, 800));
        const rr = await fetch(retryUrl);
        if (rr.ok) {
          const rdata = await rr.json();
          list = rdata?._embedded?.events || [];
        } else {
          console.warn('Ticketmaster retry failed', rr.status, await rr.text().then(t=>t.slice(0,200)));
        }
      } catch (re) {
        console.error('Ticketmaster retry error', String(re).slice(0,400));
      }
    }

    res.json({ events: list.map(normalizeTM), rawCount: list.length });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "TM proxy failure", details: String(e) });
  }
});

// ---- Eventbrite route (graceful if no public search) ----
app.get("/api/eventbrite/today", async (req, res) => {
  try {
    const token = process.env.EVENTBRITE_TOKEN;
    if (!token) return res.json({ events: [] });

    const location = (req.query.location || "Boston").trim();
    const now = new Date();
    const end = new Date(); end.setHours(23, 59, 59, 999);

    const qs = new URLSearchParams({
      "location.address": location,
      "start_date.range_start": now.toISOString(),
      "start_date.range_end": end.toISOString(),
      expand: "venue,organizer",
      page: "1",
      sort_by: "date",
    });

    const r = await fetch(`https://www.eventbriteapi.com/v3/events/search/?${qs}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (r.status === 404) return res.json({ events: [] }); // likely no public search access
    if (!r.ok) return res.status(r.status).json({ error: "Eventbrite error", details: await r.text() });

    const data = await r.json();
    const events = (data.events || []).map(ev => ({
      id: ev.id,
      title: ev.name?.text || "Eventbrite Event",
      where: ev.venue?.name || ev.venue?.address?.city || location,
      url: ev.url,
      source: "Eventbrite",
      price: 0,
      start: ev?.start?.local
        ? new Date(ev.start.local).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false })
        : "—",
      minAge: 0,
      category: "Events",
    }));

    res.json({ events });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "EB proxy failure", details: String(err) });
  }
});

// ---- SeatGeek route ----
function normalizeSG(ev) {
  const venue = ev.venue || {};
  const dt = ev.datetime_local ? new Date(ev.datetime_local) : null;
  const price = (ev.stats && (ev.stats.lowest_price || ev.stats.average_price)) || 0;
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

    const location = (req.query.location || "Boston").trim();
    const ymd = todayYMD();

    const qs = new URLSearchParams({
      "venue.city": location,
      "datetime_utc.gte": `${ymd}T00:00:00Z`,
      "datetime_utc.lte": `${ymd}T23:59:59Z`,
      per_page: "50",
      client_id: cid,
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

// ---- Yelp route ----
function yelpPriceToNumber(price) { return price ? price.length * 10 : 0; }

app.get("/api/yelp/search", async (req, res) => {
  try {
    const key = process.env.YELP_KEY;
    if (!key) return res.json({ places: [] });

    const location = (req.query.location || "Boston, MA").trim();
    const categories = req.query.categories || "restaurants,bars,hookah_bars,comedyclubs,nightlife,venues";

    const qs = new URLSearchParams({
      location,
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
      category: b.categories?.[0]?.title || "Place",
      price: yelpPriceToNumber(b.price),
      start: "—",
      minAge: 0,
      where: b.location?.address1
        ? `${b.location.address1}${b.location.city ? ", " + b.location.city : ""}`
        : (b.location?.city || "Boston"),
      url: b.url,
      source: "Yelp",
      address: b.location?.address1 || "",
    }));

    res.json({ places });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Yelp proxy failure", details: String(e) });
  }
});

// ---- Foursquare routes (discovery by ZIP/address and place details) ----
app.get('/api/foursquare/search', async (req, res) => {
  try {
    const key = process.env.FOURSQUARE_KEY;
    if (!key) return res.json({ places: [] });
    const query = (req.query.query || 'restaurant').trim();
    const near = (req.query.zip || req.query.location || req.query.near || '').trim();
    const limit = req.query.limit || '20';

    const qs = new URLSearchParams();
    qs.set('query', query);
    qs.set('limit', limit);

    // If client provided a ZIP/address, try geocoding and use ll (lat,long) param
    let geo = null;
    if (near) {
      geo = await geocodeLocation(near);
    }
    if (geo && geo.lat && geo.lon) {
      qs.set('ll', `${geo.lat},${geo.lon}`);
      // radius in meters (default 10000 if not provided)
      qs.set('radius', req.query.radius || '10000');
    } else if (near) {
      qs.set('near', near);
    }

    const r = await fetch(`https://api.foursquare.com/v3/places/search?${qs.toString()}`, {
      headers: { Authorization: key, Accept: 'application/json' },
    });
    if (!r.ok) return res.status(r.status).json({ error: 'Foursquare error', details: await r.text() });

    const data = await r.json();
    const results = data.results || [];
    const places = results.map(p => ({
      id: p.fsq_id,
      title: p.name,
      category: p.categories && p.categories[0] ? p.categories[0].name : 'Place',
      price: p.price || 0,
      where: p.location?.formatted_address || `${p.location?.address || ''} ${p.location?.locality || ''}`.trim(),
      lat: p.geocodes?.main?.latitude,
      lon: p.geocodes?.main?.longitude,
      source: 'Foursquare',
    }));

    res.json({ places });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Foursquare search failure', details: String(err) });
  }
});

// ---- Simple menu storage using JSON file ----
import fs from 'fs/promises';
import path from 'path';
const dbFile = path.join(process.cwd(), 'db.json');

async function readDb() {
  try {
    const raw = await fs.readFile(dbFile, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    return { menus: {} };
  }
}

async function writeDb(data) {
  await fs.writeFile(dbFile, JSON.stringify(data, null, 2), 'utf8');
}

// Get stored menu for a place
app.get('/api/menus/:placeId', async (req, res) => {
  try {
    const id = req.params.placeId;
    const db = await readDb();
    const record = db.menus?.[id] || null;
    if (!record) return res.json({ menuAvailable: false, menu: [] });
    return res.json({ menuAvailable: true, menu: record.items, updatedAt: record.updatedAt });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'menu lookup failed', details: String(err) });
  }
});

// Upload or replace menu for a place
app.post('/api/menus/:placeId', async (req, res) => {
  try {
    const id = req.params.placeId;
    const items = req.body.items;
    if (!Array.isArray(items)) return res.status(400).json({ error: 'items must be an array' });
    // Normalize items to {name, price}
    const normalized = items.map(it => ({ name: String(it.name || '').trim(), price: Number(it.price || 0) }));
    const db = await readDb();
    db.menus = db.menus || {};
    db.menus[id] = { items: normalized, updatedAt: new Date().toISOString() };
    await writeDb(db);
    res.json({ success: true, menu: normalized });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'menu save failed', details: String(err) });
  }
});

// Recommendations endpoint: simple subset search (up to 3 items) that fit total budget
app.post('/api/recommendations', async (req, res) => {
  try {
    const { placeId, budget = 0, people = 1 } = req.body || {};
    if (!placeId) return res.status(400).json({ error: 'placeId required' });
    const db = await readDb();
    const record = db.menus?.[placeId];
    if (!record || !Array.isArray(record.items) || record.items.length === 0) {
      return res.json({ recommendations: [], message: 'no menu available' });
    }

    const items = record.items.map((it, idx) => ({ ...it, _idx: idx }));
    const totalBudget = Number(budget || 0);
    // If menu is large, pre-filter to cheapest 20 items to limit combinatorics
    const cutoff = items.length > 20 ? items.slice().sort((a,b)=>a.price-b.price).slice(0,20) : items;

    // Generate all subsets up to size 3
    const combos = [];
    const n = cutoff.length;
    for (let i=0;i<n;i++){
      const a = cutoff[i];
      const sum1 = a.price;
      if (sum1 <= totalBudget) combos.push({ items: [a], total: sum1 });
      for (let j=i+1;j<n;j++){
        const b = cutoff[j];
        const sum2 = a.price + b.price;
        if (sum2 <= totalBudget) combos.push({ items: [a,b], total: sum2 });
        for (let k=j+1;k<n;k++){
          const c = cutoff[k];
          const sum3 = a.price + b.price + c.price;
          if (sum3 <= totalBudget) combos.push({ items: [a,b,c], total: sum3 });
        }
      }
    }

    // Sort combos by total descending (closer to budget) and limit
    const sorted = combos.sort((x,y)=> y.total - x.total).slice(0, 25);
    // Map to returnable shape
    const recommendations = sorted.map(c => ({ items: c.items.map(it=>({ name: it.name, price: it.price })), total: c.total }));
    res.json({ recommendations });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'recommendation failed', details: String(err) });
  }
});

app.get('/api/foursquare/details/:id', async (req, res) => {
  try {
    const key = process.env.FOURSQUARE_KEY;
    if (!key) return res.json({ place: null });

    const id = req.params.id;
    if (!id) return res.status(400).json({ error: 'missing id' });

    const r = await fetch(`https://api.foursquare.com/v3/places/${encodeURIComponent(id)}`, {
      headers: { Authorization: key, Accept: 'application/json' },
    });
    if (!r.ok) return res.status(r.status).json({ error: 'Foursquare details error', details: await r.text() });

    const p = await r.json();
    // Attempt to extract menu information if present in the Foursquare response
    const rawMenus = p.menus || p.menu || null;
    const menuItems = [];
    try {
      if (rawMenus) {
        // normalise to an array of menu containers
        const menusArray = Array.isArray(rawMenus) ? rawMenus : (rawMenus.menus || [rawMenus]);
        for (const m of menusArray) {
          // possible shapes: m.entries, m.sections, m.items, m.menu_items
          const entries = m.entries || m.sections || m.items || m.menu_items || [];
          if (Array.isArray(entries)) {
            for (const e of entries) {
              // e may itself be a section with nested items
              const candidateItems = e.items || e.entries || (Array.isArray(e) ? e : null);
              if (Array.isArray(candidateItems)) {
                for (const ci of candidateItems) {
                  const name = ci.name || ci.title || ci.label || (typeof ci === 'string' ? ci : null);
                  let price = null;
                  if (ci.price) price = ci.price;
                  if (!price && ci.prices && Array.isArray(ci.prices) && ci.prices[0]) price = ci.prices[0].amount || ci.prices[0].price || ci.prices[0];
                  if (name) menuItems.push({ name, price: price != null ? Number(price) : null });
                }
              } else {
                const name = e.name || e.title || e.label || (typeof e === 'string' ? e : null);
                let price = null;
                if (e.price) price = e.price;
                if (!price && e.prices && Array.isArray(e.prices) && e.prices[0]) price = e.prices[0].amount || e.prices[0].price || e.prices[0];
                if (name) menuItems.push({ name, price: price != null ? Number(price) : null });
              }
            }
          }
        }
      }
    } catch (menuErr) {
      console.warn('Foursquare menu parse warning', String(menuErr).slice(0,200));
    }

    const place = {
      id: p.fsq_id || id,
      title: p.name,
      category: p.categories && p.categories[0] ? p.categories[0].name : 'Place',
      phone: p.tel || p.phone || null,
      website: p.website || p.url || null,
      where: p.location?.formatted_address || null,
      lat: p.geocodes?.main?.latitude,
      lon: p.geocodes?.main?.longitude,
      description: p.description || null,
      hours: p.hours || null,
      photos: p.photos || null,
      // include any raw menus and a simplified menuItems array (may be empty)
      rawMenus: rawMenus || null,
      menuItems: menuItems,
      source: 'Foursquare',
    };

    res.json({ place });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Foursquare details failure', details: String(err) });
  }
});

// ---- Health check ----
app.get("/", (_req, res) => { res.send("Reebs API is running"); });

// ---- Start server (keep at bottom) ----
app.listen(PORT, () => {
  console.log(`✅ API server running on http://localhost:${PORT}`);
});
