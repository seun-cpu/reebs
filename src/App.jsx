import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

// --- Mock data (same as before) ---
const MOCK_EVENTS = [
  { id: "r1", title: "North End Pasta Spot", category: "Restaurants", price: 30, start: "18:30", minAge: 0, where: "Texas" },
  { id: "c1", title: "House DJ Night", category: "Clubs", price: 25, start: "22:30", minAge: 21, where: "Texas" },
  { id: "h1", title: "Hookah & Tea Social", category: "Hookah Lounges", price: 20, start: "21:00", minAge: 21, where: "Texas" },
  { id: "co1", title: "Stand-Up Showcase", category: "Comedy Shows", price: 18, start: "20:00", minAge: 18, where: "Texas" },
  { id: "s1", title: "Celtics Watch Party", category: "Sports", price: 0, start: "19:30", minAge: 0, where:"Texas" },
  { id: "f1", title: "Neighborhood Street Fair", category: "Fair / Festival", price: 10, start: "16:00", minAge: 0, where: "Texas" },
];

// --- Splash screen component ---
function Splash({ onDone }) {
  // Auto-dismiss after 1.5s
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
  const [results, setResults] = useState([]);
  const [showSplash, setShowSplash] = useState(true);

  function generatePlan() {
    const filtered = MOCK_EVENTS.filter(e => e.price <= budget && age >= e.minAge);
    const shuffled = [...filtered].sort(() => 0.5 - Math.random());
    setResults(shuffled.slice(0, 3));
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
        <h1 className="text-3xl md:text-4xl font-bold mb-6">Reebs — Boston Day Planner</h1>

        {/* Input card */}
        <div className="bg-white/10 p-5 md:p-6 rounded-2xl backdrop-blur-md border border-white/10 mb-8">
          <div className="grid md:grid-cols-2 gap-4">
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

          <div className="mt-4">
            <button
              onClick={generatePlan}
              className="bg-yellow-300 text-emerald-900 font-semibold px-4 py-2 rounded-xl hover:bg-yellow-400 active:translate-y-px transition"
            >
              Generate Plan
            </button>
          </div>
        </div>

        {/* Results */}
        {results.length === 0 ? (
          <p className="text-emerald-100">No plan yet — set your budget and click Generate.</p>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {results.map((e) => (
              <motion.div
                key={e.id}
                className="bg-white/10 p-4 rounded-2xl border border-white/10 hover:bg-white/15"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-lg">{e.title}</h3>
                  <span className="text-sm bg-emerald-800/50 border border-white/10 rounded-full px-2 py-0.5">
                    {e.category}
                  </span>
                </div>
                <p className="text-emerald-200">{e.where}</p>
                <div className="mt-2 text-sm">
                  <span className="opacity-80">{e.start} · </span>
                  <span>{e.price > 0 ? `$${e.price}` : "Free"}</span>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
