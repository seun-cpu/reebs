import express from 'express';
import fetch from 'node-fetch';
import { geocodeLocation } from '../utils.js';

const router = express.Router();

router.get('/search', async (req, res) => {
  try {
    const key = process.env.FOURSQUARE_KEY;
    if (!key) return res.json({ places: [] });
    const query = (req.query.query || 'restaurant').trim();
    const near = (req.query.zip || req.query.location || req.query.near || '').trim();
    const limit = req.query.limit || '20';

    const qs = new URLSearchParams();
    qs.set('query', query);
    qs.set('limit', limit);

    let geo = null;
    if (near) geo = await geocodeLocation(near);
    if (geo && geo.lat && geo.lon) {
      qs.set('ll', `${geo.lat},${geo.lon}`);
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
      name: p.name,
      title: p.name,
      categories: p.categories || [],
      category: p.categories && p.categories[0] ? p.categories[0].name : 'Place',
      price: p.price || 0,
      location: p.location || {},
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

router.get('/details/:id', async (req, res) => {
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
    // try to extract menus if present
    const rawMenus = p.menus || p.menu || null;
    const menuItems = [];
    try {
      if (rawMenus) {
        const menusArray = Array.isArray(rawMenus) ? rawMenus : (rawMenus.menus || [rawMenus]);
        for (const m of menusArray) {
          const entries = m.entries || m.sections || m.items || m.menu_items || [];
          if (Array.isArray(entries)) {
            for (const e of entries) {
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
      console.warn('Foursquare menu parse warning', String(menuErr).slice(0, 200));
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
      rawMenus: rawMenus || null,
      menuItems,
      source: 'Foursquare',
    };

    res.json({ place });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Foursquare details failure', details: String(err) });
  }
});

export default router;
