import fetch from 'node-fetch';

// Helpers shared between route modules
export function todayUtcWindow() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return { startUtc: `${y}-${m}-${d}T00:00:00Z`, endUtc: `${y}-${m}-${d}T23:59:59Z` };
}

export function todayYMD() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export async function geocodeLocation(q) {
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
