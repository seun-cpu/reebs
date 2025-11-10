import React, { useState, useEffect } from "react";
import MenuUploader from './MenuUploader';
import { motion, AnimatePresence } from "framer-motion";

// --- Mock data (fallback) ---
const MOCK_EVENTS = [
  { id: "r1", title: "North End Pasta Spot", category: "Restaurants", price: 30, start: "18:30", minAge: 0, where: "Texas", address: "1238 COM", source: "Reebs" },
  { id: "c1", title: "House DJ Night", category: "Clubs", price: 25, start: "22:30", minAge: 21, where: "Texas", address: "1238 COM", source: "Reebs" },
  { id: "h1", title: "Hookah & Tea Social", category: "Hookah Lounges", price: 20, start: "21:00", minAge: 21, where: "Texas", address: "1238 COM", source: "Reebs" },
  { id: "co1", title: "Stand-Up Showcase", category: "Comedy Shows", price: 18, start: "20:00", minAge: 18, where: "Texas", address: "1238 COM", source: "Reebs" },
  { id: "s1", title: "Celtics Watch Party", category: "Sports", price: 0,  start: "19:30", minAge: 0,  where: "Texas", address: "1238 COM", source: "Reebs" },
  { id: "f1", title: "Neighborhood Street Fair", category: "Fair / Festival", price: 10, start: "16:00", minAge: 0,  where: "Texas", address: "1238 COM", source: "Reebs" },
];

// --- Splash screen ---
function Splash({ onDone }) {
  useEffect(() => {
    const t = setTimeout(() => onDone?.(), 1500);
    return () => clearTimeout(t);
  }, [onDone]);

  return (
    <motion.div
      className="fixed inset-0 z-50 grid place-items-center bg-gradient-to-br from-emerald-900 via-emerald-700 to-lime-600"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 110, damping: 12 }}
        className="rounded-3xl px-10 py-8 bg-white/10 backdrop-blur-md border border-white/20 shadow-2xl"
      >
        <div className="text-5xl font-black tracking-tight text-white text-center">reebs</div>
        <div className="text-emerald-100 text-center mt-1">Weekend Generator · Boston</div>
      </motion.div>
    </motion.div>
  );
}

export default function App() {
  const [budget, setBudget] = useState(50);
  const [age, setAge] = useState(25);
  const [address, setAddress] = useState("");
  const [results, setResults] = useState([]);
  const [showSplash, setShowSplash] = useState(true);
  const [loading, setLoading] = useState(false);
  // We don't need a 'live' fallback behavior — always show what Ticketmaster and Foursquare return
  const [places, setPlaces] = useState([]);
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [recommendations, setRecommendations] = useState([]);

  const MOCK_RESTAURANTS = [
    { id: 'rest1', title: 'Local Pizza', category: 'Restaurant', price: 20, where: 'Local', source: 'Mock' },
    { id: 'rest2', title: 'Neighborhood Diner', category: 'Restaurant', price: 15, where: 'Local', source: 'Mock' },
  ];

  function shuffle(arr) { return [...arr].sort(() => 0.5 - Math.random()); }

  async function generatePlan() {
    try {
      setLoading(true);
      const loc = encodeURIComponent(address || 'Boston');

      // Fetch events from Ticketmaster and restaurants from Foursquare
      const [tmRes, fsqRes] = await Promise.allSettled([
        fetch(`http://localhost:5174/api/ticketmaster/today?location=${loc}`).then(r => r.json()),
        fetch(`http://localhost:5174/api/foursquare/search?near=${loc}&query=restaurant&limit=20`).then(r => r.json()),
      ]);

  const tm = tmRes.status === 'fulfilled' ? (tmRes.value.events || []) : [];
  const tmCount = tmRes.status === 'fulfilled' ? (tmRes.value.rawCount || tm.length) : 0;
      const fsq = fsqRes.status === 'fulfilled' ? (fsqRes.value.places || []) : [];

      // Aggregate events and restaurants
      const events = [...tm].filter(Boolean);
      const restaurants = fsq.map(p => ({ id: p.id, title: p.title, category: p.category || 'Restaurant', price: p.price || 0, where: p.where, source: p.source || 'Foursquare', address: p.where }));

      // Pick up to 4 Ticketmaster events (may be zero) and up to 2 Foursquare restaurants
      const pickedEvents = events.length ? shuffle(events).slice(0, Math.min(4, events.length)) : [];
      const pickedRestaurants = restaurants.length ? shuffle(restaurants).slice(0, 2) : [];

      // Combine: 4 events first, then 2 restaurants
      const combined = [...pickedEvents, ...pickedRestaurants];

      // Optionally filter by budget for restaurants (simple filter)
      const filteredCombined = combined.filter(item => {
        if (item.category && item.category.toLowerCase().includes('restaurant')) {
          return (item.price || 0) <= budget;
        }
        return true; // keep events regardless of price here
      });

      setResults(filteredCombined.slice(0, 6));
    } catch (err) {
      console.error(err);
      // fallback: 4 mock events + 2 mock restaurants
      const fallback = [...shuffle(MOCK_EVENTS).slice(0, 4), ...MOCK_RESTAURANTS.slice(0, 2)];
      setResults(fallback);
    } finally {
      setLoading(false);
    }
  }

  // --- Foursquare search ---
  async function searchPlaces() {
    try {
      const near = encodeURIComponent(address || "");
      const r = await fetch(`http://localhost:5174/api/foursquare/search?near=${near}&query=restaurant&limit=12`);
      const data = await r.json();
      setPlaces(data.places || []);
    } catch (err) {
      console.error(err);
      setPlaces([]);
    }
  }

  async function selectPlace(id) {
    try {
      const r = await fetch(`http://localhost:5174/api/foursquare/details/${id}`);
      const data = await r.json();
      setSelectedPlace(data.place || null);
      // Prefer menus returned by Foursquare details if available, otherwise load stored menu
      const place = data.place || null;
      if (place && Array.isArray(place.menuItems) && place.menuItems.length > 0) {
        // normalise items to {name, price}
        const normalized = place.menuItems.map(it => ({ name: it.name || it.title || String(it), price: Number(it.price || it.amount || 0) }));
        setMenuItems(normalized);
      } else {
        const m = await fetch(`http://localhost:5174/api/menus/${id}`);
        const md = await m.json();
        setMenuItems(md.menu || []);
      }
      setRecommendations([]);
    } catch (err) {
      console.error(err);
    }
  }

  async function uploadMenu(items) {
    if (!selectedPlace) return;
    const r = await fetch(`http://localhost:5174/api/menus/${selectedPlace.id}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items })
    });
    const data = await r.json();
    if (data.success) setMenuItems(data.menu || []);
  }

  async function getRecommendations() {
    if (!selectedPlace) return;
    const totalBudget = Number(budget || 0);
    const r = await fetch(`http://localhost:5174/api/recommendations`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ placeId: selectedPlace.id, budget: totalBudget, people: 1 })
    });
    const data = await r.json();
    setRecommendations(data.recommendations || []);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-900 via-emerald-700 to-lime-600 text-white">
      {/* Splash */}
      <AnimatePresence>{showSplash && <Splash onDone={() => setShowSplash(false)} />}</AnimatePresence>

      {/* Top bar */}
      <header className="sticky top-0 z-10 bg-emerald-900/40 backdrop-blur border-b border-white/10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="font-black tracking-tight text-xl">reebs</div>
          <button
            onClick={() => setShowSplash(true)}
            className="text-emerald-100/80 hover:text-white text-sm"
            title="Replay splash"
          >
            Replay
          </button>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-5xl mx-auto px-4 py-8">
        <h1 className="text-3xl md:text-4xl font-bold mb-6">
        Ask Reebs {address ? ` (near ${address})` : ""}
        </h1>

        {/* Input card */}
        <div className="bg-white/10 p-5 md:p-6 rounded-2xl backdrop-blur-md border border-white/10 mb-8">
          <div className="grid md:grid-cols-3 gap-4">
            <div className="md:col-span-1">
              <label className="block text-sm mb-1">Address / Location</label>
              <input
                type="text"
                className="w-full px-3 py-2 rounded-lg text-emerald-950"
                placeholder="e.g., Cambridge, MA or 02139"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm mb-1">Budget ($)</label>
              <input
                type="number"
                className="w-full px-3 py-2 rounded-lg text-emerald-950"
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value || 0))}
                min={0}
              />
            </div>

            <div>
              <label className="block text-sm mb-1">Age</label>
              <input
                type="number"
                className="w-full px-3 py-2 rounded-lg text-emerald-950"
                value={age}
                onChange={(e) => setAge(Number(e.target.value || 0))}
                min={0}
              />
            </div>
          </div>

          <div className="mt-4 flex items-center gap-3">
          <button
  onClick={generatePlan}
  className="bg-yellow-300 text-gray-900 font-semibold px-4 py-2 rounded-xl hover:bg-yellow-400 active:translate-y-px transition disabled:opacity-60"
  disabled={loading}
>
  {loading ? "Generating..." : "Let's Find a Match"}
</button>
            <span className="text-sm text-emerald-100/80">
              Pulls Ticketmaster + Yelp (Eventbrite when enabled)
            </span>
          </div>
        </div>

        {/* Results */}
        {!liveEventsAvailable && (
          <div className="bg-yellow-200 text-emerald-900 p-3 rounded mb-4">
            Live events not found for this ZIP — showing fallback recommendations. To improve results, try a nearby ZIP or ensure your Ticketmaster API key has proper access.
          </div>
        )}
        <div className="bg-white/5 p-4 rounded-2xl mb-6">
          <h2 className="font-bold mb-2">Search restaurants (Foursquare)</h2>
          <div className="flex gap-2">
            <input type="text" className="flex-1 px-3 py-2 rounded-lg text-emerald-950" placeholder="ZIP or city" value={address} onChange={e=>setAddress(e.target.value)} />
            <button className="bg-emerald-200 text-emerald-900 px-3 rounded-lg" onClick={searchPlaces}>Search</button>
          </div>
          <div className="grid md:grid-cols-2 gap-3 mt-3">
            {places.map(p=> (
              <div key={p.id} className="p-2 bg-white/8 rounded">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-semibold text-sm">{p.title}</div>
                    <div className="text-xs opacity-80">{p.where}</div>
                  </div>
                  <div className="flex flex-col gap-1">
                    <button className="px-2 py-1 bg-yellow-300 text-sm text-emerald-900 rounded" onClick={()=>selectPlace(p.id)}>Select</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {selectedPlace && (
          <div className="bg-white/10 p-4 rounded-2xl mb-6">
            <h3 className="font-bold">Selected: {selectedPlace.title}</h3>
            <p className="text-sm opacity-80">{selectedPlace.where}</p>
            <div className="mt-3 grid md:grid-cols-2 gap-4">
              <div>
                <h4 className="font-semibold mb-2">Stored Menu</h4>
                {menuItems.length === 0 ? <p className="text-sm opacity-80">No menu uploaded yet.</p> : (
                  <ul className="text-sm space-y-1">
                    {menuItems.map((it, idx)=>(<li key={idx}>{it.name} — ${it.price}</li>))}
                  </ul>
                )}
              </div>

              <div>
                <h4 className="font-semibold mb-2">Actions</h4>
                <MenuUploader onSave={(items)=>uploadMenu(items)} />
                <div className="mt-2">
                  <button className="bg-yellow-300 text-emerald-900 px-3 py-2 rounded" onClick={getRecommendations}>Get Recommendations for ${budget}</button>
                </div>
              </div>
            </div>

            {recommendations.length > 0 && (
              <div className="mt-4">
                <h4 className="font-semibold">Recommendations</h4>
                <ul className="space-y-2">
                  {recommendations.map((r, i)=>(
                    <li key={i} className="bg-white/6 p-2 rounded">{r.items.map(it=>it.name).join(' + ')} — <strong>${r.total}</strong></li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
        {results.length === 0 ? (
          <p className="text-emerald-100">No plan yet — set your inputs and click Generate.</p>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {results.map((e) => (
              <motion.div
                key={`${e.source || "local"}-${e.id}`}
                className="bg-white/10 p-4 rounded-2xl border border-white/10 hover:bg-white/15"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-bold text-lg line-clamp-2">{e.title}</h3>
                  <span className="text-xs bg-emerald-800/50 border border-white/10 rounded-full px-2 py-0.5 shrink-0">
                    {e.category || "Event"}
                  </span>
                </div>

                <p className="text-emerald-200 mt-1">{e.where}</p>
                {e.address && (
                  <p className="text-emerald-200 text-sm opacity-90">{e.address}</p>
                )}

                <div className="mt-2 text-sm flex items-center gap-2">
                  <span className="opacity-80">{e.start || "—"} ·</span>
                  <span>{e.price > 0 ? `$${e.price}` : "Free"}</span>
                  <span className="text-[11px] opacity-80 ml-auto">{e.source || "Reebs"}</span>
                  {e.url && (
                    <a
                      href={e.url}
                      target="_blank"
                      rel="noreferrer"
                      className="underline decoration-white/40 hover:decoration-white"
                    >
                      View
                    </a>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
