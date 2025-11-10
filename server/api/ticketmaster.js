import express from 'express';
import fetch from 'node-fetch';
import { todayUtcWindow, geocodeLocation } from '../utils.js';

const router = express.Router();

function normalizeTM(ev) {
  const venue = ev._embedded?.venues?.[0];
  const dt = ev.dates?.start?.dateTime ? new Date(ev.dates.start.dateTime) : null;
  return {
    id: ev.id,
    title: ev.name || 'Ticketmaster Event',
    category: ev.classifications?.[0]?.segment?.name || 'Events',
    price: ev.priceRanges?.[0]?.min || 0,
    start: dt
      ? new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', hour12: false }).format(dt)
      : '—',
    minAge: 0,
    where: venue?.name || venue?.city?.name || 'Boston',
    url: ev.url,
    source: 'Ticketmaster',
  };
}

router.get('/today', async (req, res) => {
  try {
    const key = process.env.TM_KEY;
    if (!key) return res.json({ events: [] });
    const rawLocation = (req.query.location || 'Boston').trim();
    const location = rawLocation;
    const { startUtc, endUtc } = todayUtcWindow();

    const qs = new URLSearchParams({
      startDateTime: startUtc,
      endDateTime: endUtc,
      sort: 'date,asc',
      size: '50',
      apikey: key,
    });

    const isZip = /^\d{5}(-\d{4})?$/.test(location);
    let geo = await geocodeLocation(location);

    if (geo && geo.lat && geo.lon) {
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
      return res.status(r.status).json({ error: 'Ticketmaster error', details: txt });
    }
    const data = await r.json();
    let list = data?._embedded?.events || [];

    if ((!list || list.length === 0) && !req.query._retried) {
      try {
        const retryEndDate = new Date();
        retryEndDate.setDate(retryEndDate.getDate() + 2);
        const retryEnd = `${retryEndDate.getFullYear()}-${String(retryEndDate.getMonth() + 1).padStart(2, '0')}-${String(retryEndDate.getDate()).padStart(2, '0')}T23:59:59Z`;
        qs.set('endDateTime', retryEnd);
        qs.set('size', '200');
        const retryUrl = `https://app.ticketmaster.com/discovery/v2/events.json?${qs.toString()}&__retry=1`;
        console.log('Ticketmaster retry URL', retryUrl.slice(0, 800));
        const rr = await fetch(retryUrl);
        if (rr.ok) {
          const rdata = await rr.json();
          list = rdata?._embedded?.events || [];
        } else {
          console.warn('Ticketmaster retry failed', rr.status, await rr.text().then(t => t.slice(0, 200)));
        }
      } catch (re) {
        console.error('Ticketmaster retry error', String(re).slice(0, 400));
      }
    }

    res.json({ events: list.map(normalizeTM), rawCount: list.length });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'TM proxy failure', details: String(e) });
  }
});

export default router;
