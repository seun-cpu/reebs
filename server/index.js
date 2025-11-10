import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs/promises';
import path from 'path';
import ticketmasterRouter from './api/ticketmaster.js';
import foursquareRouter from './api/foursquare.js';
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5174;

// Simple JSON file DB for menus (lightweight)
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

// Mount API routers
app.use('/api/ticketmaster', ticketmasterRouter);
app.use('/api/foursquare', foursquareRouter);

// Menus endpoints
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

app.post('/api/menus/:placeId', async (req, res) => {
  try {
    const id = req.params.placeId;
    const items = req.body.items;
    if (!Array.isArray(items)) return res.status(400).json({ error: 'items must be an array' });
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

// Recommendations
app.post('/api/recommendations', async (req, res) => {
  try {
    const { placeId, budget = 0, people = 1 } = req.body || {};
    if (!placeId) return res.status(400).json({ error: 'placeId required' });
    const db = await readDb();
    const record = db.menus?.[placeId];
    if (!record || !Array.isArray(record.items) || record.items.length === 0) return res.json({ recommendations: [], message: 'no menu available' });

    const items = record.items.map((it, idx) => ({ ...it, _idx: idx }));
    const totalBudget = Number(budget || 0);
    const cutoff = items.length > 20 ? items.slice().sort((a, b) => a.price - b.price).slice(0, 20) : items;
    const combos = [];
    const n = cutoff.length;
    for (let i = 0; i < n; i++) {
      const a = cutoff[i];
      const sum1 = a.price;
      if (sum1 <= totalBudget) combos.push({ items: [a], total: sum1 });
      for (let j = i + 1; j < n; j++) {
        const b = cutoff[j];
        const sum2 = a.price + b.price;
        if (sum2 <= totalBudget) combos.push({ items: [a, b], total: sum2 });
        for (let k = j + 1; k < n; k++) {
          const c = cutoff[k];
          const sum3 = a.price + b.price + c.price;
          if (sum3 <= totalBudget) combos.push({ items: [a, b, c], total: sum3 });
        }
      }
    }
    const sorted = combos.sort((x, y) => y.total - x.total).slice(0, 25);
    const recommendations = sorted.map(c => ({ items: c.items.map(it => ({ name: it.name, price: it.price })), total: c.total }));
    res.json({ recommendations });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'recommendation failed', details: String(err) });
  }
});

// Health
app.get('/', (_req, res) => { res.send('Reebs API is running'); });

app.listen(PORT, () => {
  console.log(`✅ API server running on http://localhost:${PORT}`);
});
