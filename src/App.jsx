// src/App.jsx
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

/* -----------------------------
   Mock fallback events
----------------------------- */
const MOCK_EVENTS = [
  { id: "r1", title: "North End Pasta Spot", category: "Restaurants", price: "$30", start: "18:30", where: "Boston, MA", source: "Reebs" },
  { id: "c1", title: "House DJ Night", category: "Clubs", price: "$25", start: "22:30", where: "Boston, MA", source: "Reebs" },
  { id: "h1", title: "Hookah & Tea Social", category: "Hookah Lounges", price: "$20", start: "21:00", where: "Boston, MA", source: "Reebs" },
  { id: "co1", title: "Stand-Up Showcase", category: "Comedy Shows", price: "$18", start: "20:00", where: "Boston, MA", source: "Reebs" },
  { id: "s1", title: "Celtics Watch Party", category: "Sports", price: "Free", start: "19:30", where: "Boston, MA", source: "Reebs" },
  { id: "f1", title: "Neighborhood Street Fair", category: "Fair / Festival", price: "$10", start: "16:00", where: "Boston, MA", source: "Reebs" },
];

/* -----------------------------
   Splash screen
----------------------------- */
function Splash({ onDone }) {
  useEffect(() => {
    const t = setTimeout(() => onDone(), 1500);
    return () => clearTimeout(t);
  }, [onDone]);

  return (
    <motion.div
      className="fixed inset-0 z-50 grid place-items-center bg-gradient-to-br from-slate-950 via-slate-900 to-black"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 110, damping: 12 }}
        className="rounded-3xl px-10 py-8 bg-white/5 backdrop-blur-2xl border border-white/15 shadow-2xl"
      >
        <div className="text-center">
          <div className="text-5xl md:text-6xl font-cronde font-bold tracking-tight text-white">
            reebs
          </div>
          <div className="text-slate-200 text-sm md:text-base mt-2 font-light">
            Curated plans made for right now.
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* -----------------------------
   Helper functions
----------------------------- */
function formatEventDate(isoLike) {
  if (!isoLike) return "Flexible time";
  const d = new Date(isoLike);
  if (isNaN(d.getTime())) return "Flexible time";
  return d.toLocaleString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function buildMapsSearchUrl(title, where) {
  const query = [title, where].filter(Boolean).join(" ");
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    query
  )}`;
}

function buildMapsEmbedUrl(title, where) {
  const query = [title, where].filter(Boolean).join(" ");
  return `https://www.google.com/maps?q=${encodeURIComponent(
    query
  )}&output=embed`;
}

// Match backend makeKey: lowercased "title|where"
function makeKey(item) {
  const title = (item.title || "").toLowerCase();
  const where = (item.where || "").toLowerCase();
  return `${title}|${where}`;
}

// Auto-detect role (Food / Activity / Nightcap) from event
function detectRoleForEvent(event) {
  const cat = (event.category || "").toLowerCase();
  const tags = (event.tags || []).map((t) => t.toLowerCase());
  const source = (event.source || "").toLowerCase();

  // Food
  if (
    cat.includes("restaurant") ||
    cat.includes("brunch") ||
    cat.includes("dessert") ||
    tags.some((t) =>
      ["food", "brunch", "pizza", "diner", "bakery", "tacos", "bbq"].some((k) =>
        t.includes(k)
      )
    )
  ) {
    return "Food";
  }

  // Nightcap
  if (
    ["nightlife", "bar", "club", "rooftop"].some((k) => cat.includes(k)) ||
    tags.some((t) =>
      ["cocktails", "speakeasy", "late night", "rooftop"].some((k) =>
        t.includes(k)
      )
    )
  ) {
    return "Nightcap";
  }

  // Activity (default)
  if (
    cat.includes("activity") ||
    ["concert", "sports", "comedy", "festival", "event"].some((k) =>
      cat.includes(k)
    ) ||
    source === "ticketmaster" ||
    tags.some((t) =>
      ["arcade", "karaoke", "paint", "market", "museum"].some((k) =>
        t.includes(k)
      )
    )
  ) {
    return "Activity";
  }

  return "Activity";
}

/* ========================================================================
   MAIN APP
=========================================================================== */
export default function App() {
  const [budget, setBudget] = useState(50);
  const [age, setAge] = useState(25);
  const [address, setAddress] = useState("");

  const [results, setResults] = useState([]); // "Other things Reebs found"
  const [loading, setLoading] = useState(false);
  const [showSplash, setShowSplash] = useState(true);

  const [planPrompt, setPlanPrompt] = useState("");
  const [planMood, setPlanMood] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [smartPlan, setSmartPlan] = useState(null);

  const [loadingPhraseIndex, setLoadingPhraseIndex] = useState(0);

  // To prevent duplicates / for backend scoring penalty
  const [usedKeys, setUsedKeys] = useState([]);

  const handleSplashDone = () => setShowSplash(false);

  function shuffle(arr) {
    return [...arr].sort(() => Math.random() - 0.5);
  }

  const loadingPhrases = [
    "Scanning local spots and events…",
    "Checking what’s actually open for your window…",
    "Balancing food, museums, and nightcaps…",
    "Weighing mood, budget, and timing…",
    "Shuffling so it never feels basic…",
  ];

  /* ----------------------------
     Loading phrase rotation
  ----------------------------- */
  useEffect(() => {
    if (!loading) return;
    let i = 0;
    setLoadingPhraseIndex(0);
    const id = setInterval(() => {
      i = (i + 1) % loadingPhrases.length;
      setLoadingPhraseIndex(i);
    }, 1200);
    return () => clearInterval(id);
  }, [loading]);

  /* --------------------------------
     SMART PLAN GENERATOR (server-powered)
  -------------------------------- */
  async function generatePlan(options = {}) {
    const {
      overrideAddress,
      overrideBudget,
      overrideAge,
      overrideStartTime,
      overrideEndTime,
      overrideMood,
      overridePrompt,
    } = options;

    setLoading(true);
    setSmartPlan(null);
    setResults([]);
    setUsedKeys([]);

    const loc = overrideAddress ?? (address || "Boston");
    const totalBudget = Number(
      overrideBudget !== undefined ? overrideBudget : budget || 0
    );

    try {
      const res = await fetch("http://localhost:5176/api/plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          location: loc,
          budget: totalBudget,
          age: overrideAge ?? age,
          startTime: overrideStartTime ?? (startTime || null),
          endTime: overrideEndTime ?? (endTime || null),
          mood: overrideMood ?? (planMood || null),
          prompt: overridePrompt ?? (planPrompt || null),
        }),
      });

      const data = await res.json();

      if (data.plan) {
        // plan from backend already includes narrative
        setSmartPlan(data.plan);
      }

      if (Array.isArray(data.events) && data.events.length > 0) {
        setResults(data.events);
      } else {
        const fallback = shuffle(MOCK_EVENTS).slice(0, 6);
        setResults(fallback);
      }

      // Track used keys across plan + other events
      const seen = new Set();

      if (data.plan?.segments) {
        data.plan.segments.forEach((s) => {
          if (s.title || s.where) seen.add(makeKey(s));
        });
      }
      if (Array.isArray(data.events)) {
        data.events.forEach((e) => {
          if (e.title || e.where) seen.add(makeKey(e));
        });
      }

      setUsedKeys(Array.from(seen));
    } catch (err) {
      console.error("Generate error:", err);
      const fallback = shuffle(MOCK_EVENTS).slice(0, 6);
      setResults(fallback);
    } finally {
      setLoading(false);
    }
  }

  /* --------------------------------
     Surprise Me
  -------------------------------- */
  function handleSurpriseMe() {
    const moods = ["Chill", "Romantic", "Fun", "Creative", "Turnt"];
    const randomMood = moods[Math.floor(Math.random() * moods.length)];
    const defaultStart = "19:00";
    const defaultEnd = "23:00";

    setPlanMood(randomMood);
    if (!startTime && !endTime) {
      setStartTime(defaultStart);
      setEndTime(defaultEnd);
    }
    if (!address) {
      setAddress("Boston");
    }

    generatePlan({
      overrideMood: randomMood,
      overrideStartTime: startTime || defaultStart,
      overrideEndTime: endTime || defaultEnd,
      overrideAddress: address || "Boston",
    });
  }

  /* --------------------------------
     SWAP A SINGLE SEGMENT (server-driven)
  -------------------------------- */
  async function swapSegment(role, index) {
    if (!smartPlan || !smartPlan.segments) return;

    const loc = address || "Boston";

    try {
      const res = await fetch("http://localhost:5176/api/plan/swap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          location: loc,
          role,
          mood: planMood || null,
          prompt: planPrompt || null,
          age,
          usedKeys,
          currentPlan: smartPlan,
          replaceIndex: index,
          otherItems: results,
        }),
      });

      const data = await res.json();

      if (data.plan) {
        const mergedPlan = {
          ...data.plan,
          narrative:
            data.narrative ??
            data.plan.narrative ??
            smartPlan.narrative,

          // ⭐ KEEP THE ORIGINAL DATE THE PLAN WAS BUILT FOR
          planDate: smartPlan.planDate,
        };

        setSmartPlan(mergedPlan);

        if (data.replacement) {
          setUsedKeys((prev) => {
            const s = new Set(prev);
            s.add(makeKey(data.replacement));
            return Array.from(s);
          });
        }
      }
    } catch (err) {
      console.error("Swap error:", err);
    }
  }

  /* --------------------------------
     ADD AN "OTHER THING" INTO THE PLAN
  -------------------------------- */
  async function handleAddToPlan(item) {
    if (!smartPlan) return;

    const role = detectRoleForEvent(item);
    const loc = address || "Boston";

    try {
      const res = await fetch("http://localhost:5176/api/plan/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          location: loc,
          role,
          mood: planMood || null,
          prompt: planPrompt || null,
          age,
          currentPlan: smartPlan, // already includes original planDate
          item,
        }),
      });

      const data = await res.json();

      if (data.plan) {
        const mergedPlan = {
          ...data.plan,
          narrative:
            data.narrative ??
            data.plan.narrative ??
            smartPlan.narrative,

          // ⭐ KEEP ORIGINAL PLAN DATE EVEN AFTER ADDING ITEMS
          planDate: smartPlan.planDate,
        };

        setSmartPlan(mergedPlan);

        setUsedKeys((prev) => {
          const s = new Set(prev);
          s.add(makeKey(item));
          return Array.from(s);
        });
      }
    } catch (err) {
      console.error("Add-to-plan error:", err);
    }
  }

  /* --------------------------------
     MAIN UI
  -------------------------------- */
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-black text-white antialiased">
      {/* Light texture overlay */}
      <div className="pointer-events-none fixed inset-0 opacity-[0.18] mix-blend-soft-light bg-[radial-gradient(circle_at_top,_#ffffff33,_transparent_55%),radial-gradient(circle_at_bottom,_#4b556333,_transparent_55%)]" />

      <AnimatePresence>
        {showSplash && <Splash onDone={handleSplashDone} />}
      </AnimatePresence>

      {/* Header */}
      <header className="sticky top-0 z-10 bg-slate-950/70 backdrop-blur border-b border-white/10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex flex-col">
            <span className="font-serif text-xl font-semibold tracking-tight">
              reebs
            </span>
            <span className="text-[11px] text-slate-300 uppercase tracking-[0.22em] mt-0.5">
              Vibes Curator
            </span>
          </div>

          <button
            onClick={() => setShowSplash(true)}
            className="text-slate-200/80 hover:text-white text-xs border border-white/20 rounded-full px-3 py-1"
          >
            Replay Intro
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-10 md:py-12">
        {/* Title */}
        <section className="mb-8">
          <h1 className="text-3xl md:text-4xl font-semibold tracking-tight mb-2">
            Plans that actually fit your day.
          </h1>
          <p className="text-sm md:text-base text-slate-300 max-w-xl">
            Set your window, budget, and vibe. Reebs pulls from local spots,
            museums, and events to build a plan that feels intentional for that day.
          </p>
        </section>

        {/* Input Card */}
        <section className="bg-white/5 p-6 md:p-7 rounded-3xl backdrop-blur-2xl border border-white/10 shadow-[0_18px_45px_rgba(0,0,0,0.5)] space-y-6">
          {/* Location / Budget / Age */}
          <div className="grid md:grid-cols-3 gap-6">
            <div>
              <label className="block text-xs font-medium text-slate-200 mb-1 uppercase tracking-[0.18em]">
                Address / Location
              </label>
              <input
                type="text"
                className="w-full px-3 py-2 rounded-lg bg-white/90 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                placeholder="Boston, Dorchester, 02118..."
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-200 mb-1 uppercase tracking-[0.18em]">
                Budget (optional)
              </label>
              <input
                type="number"
                className="w-full px-3 py-2 rounded-lg bg-white/90 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                value={budget}
                min={10}
                onChange={(e) => setBudget(Number(e.target.value || 0))}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-200 mb-1 uppercase tracking-[0.18em]">
                Age
              </label>
              <input
                type="number"
                className="w-full px-3 py-2 rounded-lg bg-white/90 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                value={age}
                onChange={(e) => setAge(Number(e.target.value || 0))}
              />
            </div>
          </div>

          {/* Time window */}
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-medium text-slate-200 mb-1 uppercase tracking-[0.18em]">
                Start time
              </label>
              <input
                type="time"
                className="w-full px-3 py-2 rounded-lg bg-white/90 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-200 mb-1 uppercase tracking-[0.18em]">
                End time
              </label>
              <input
                type="time"
                className="w-full px-3 py-2 rounded-lg bg-white/90 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
              />
            </div>
          </div>

          {/* Mood selection */}
          <div>
            <label className="block text-xs font-medium text-slate-200 mb-1 uppercase tracking-[0.18em]">
              Mood
            </label>
            <div className="flex flex-wrap gap-2 mt-2">
              {["Chill", "Romantic", "Fun", "Creative", "Turnt"].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setPlanMood((prev) => (prev === m ? "" : m))}
                  className={`px-4 py-1.5 rounded-full text-xs border font-medium transition ${
                    planMood === m
                      ? "bg-indigo-400 text-slate-900 border-indigo-300 shadow"
                      : "bg-white/5 border-white/25 text-slate-100 hover:bg-white/10"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          {/* Free-form user vibe input */}
          <div>
            <label className="block text-xs font-medium text-slate-200 mb-1 uppercase tracking-[0.18em]">
              Tell Reebs your vibe (date + feel)
            </label>
            <textarea
              className="w-full px-3 py-2 rounded-lg bg-white/90 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 min-h-[90px]"
              placeholder={`"Low-key Saturday under $80, no clubs"\n"Sunday day date next weekend, start around 1pm"`}
              value={planPrompt}
              onChange={(e) => setPlanPrompt(e.target.value)}
            />
          </div>

          {/* Generate plan + loader */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => generatePlan()}
                className="bg-indigo-400 text-slate-900 font-semibold px-5 py-3 rounded-xl hover:bg-indigo-300 active:translate-y-px transition shadow-md disabled:opacity-60 disabled:cursor-not-allowed"
                disabled={loading}
              >
                {loading ? "Generating plan…" : "What’s the move?"}
              </button>

              <button
                type="button"
                onClick={handleSurpriseMe}
                className="px-4 py-2 rounded-xl border border-white/25 text-xs text-slate-100 hover:bg-white/5 transition"
                disabled={loading}
              >
                Surprise me
              </button>
            </div>

            {loading && (
              <motion.div
                className="text-xs text-slate-200 mt-1"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
              >
                {loadingPhrases[loadingPhraseIndex]}
              </motion.div>
            )}
          </div>
        </section>

        {/* Smart Plan Card */}
        {smartPlan && (
          <motion.section
            className="bg-white/7 p-6 md:p-7 rounded-3xl backdrop-blur-2xl border border-white/12 shadow-[0_18px_45px_rgba(0,0,0,0.65)] mt-10 space-y-5"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="text-[11px] uppercase tracking-[0.22em] text-slate-200">
              Lifestyle Smart-Plan
            </div>

            <h2 className="text-2xl md:text-3xl font-semibold tracking-tight">
              {smartPlan.title}
            </h2>

            {/* Narrative block */}
            {smartPlan.narrative && (
              <div className="mt-2 text-sm text-slate-300 leading-relaxed bg-black/20 p-4 rounded-2xl border border-white/10 whitespace-pre-line">
                {smartPlan.narrative}
              </div>
            )}

            {/* Plan metadata */}
            <div className="mt-3 text-sm text-slate-200 space-y-1">
              <div>
                <span className="font-medium text-slate-50">Mood:</span>{" "}
                <span className="font-normal">{smartPlan.mood}</span>
              </div>
              <div>
                <span className="font-medium text-slate-50">Time:</span>{" "}
                <span className="font-normal">{smartPlan.timeWindowLabel}</span>
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1">
                <div>
                  <span className="font-medium text-slate-50">
                    Estimated total:
                  </span>{" "}
                  <span className="font-normal">
                    ~${smartPlan.estimatedTotal}
                  </span>
                </div>
                <div className="text-slate-300 text-xs">
                  budget: ${smartPlan.budget}
                </div>
              </div>
            </div>

            {/* Segments */}
            <div className="mt-4 space-y-4">
              {smartPlan.segments?.map((seg, idx) => {
                const description = [seg.category, seg.where]
                  .filter(Boolean)
                  .join(" · ");

                return (
                  <motion.div
                    key={`${seg.role}-${idx}-${seg.title}`}
                    className="text-sm bg-black/35 rounded-xl px-4 py-3 border border-white/10 shadow-sm"
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    {/* Row */}
                    <div className="flex items-start gap-4">
                      <div className="text-[11px] uppercase tracking-[0.22em] text-slate-300 font-medium mt-1 whitespace-nowrap">
                        {seg.role}
                      </div>

                      <div className="flex-1 space-y-1">
                        <div className="font-medium text-[15px] text-white">
                          {seg.title}
                        </div>
                        {description && (
                          <div className="text-xs text-slate-300">
                            {description}
                          </div>
                        )}
                      </div>

                      <div className="text-xs text-right space-y-1 min-w-[80px]">
                        <div className="font-medium text-slate-50">
                          {seg.price || "—"}
                        </div>

                        <div className="flex flex-col items-end gap-1">
                          {seg.url && (
                            <a
                              href={seg.url}
                              target="_blank"
                              rel="noreferrer"
                              className="underline text-slate-200 hover:text-white"
                            >
                              Details
                            </a>
                          )}
                          <a
                            href={buildMapsSearchUrl(seg.title, seg.where)}
                            target="_blank"
                            rel="noreferrer"
                            className="underline text-slate-200/80 hover:text-white"
                          >
                            Maps
                          </a>
                        </div>
                      </div>
                    </div>

                    {/* Swap row */}
                    <div className="mt-3 flex items-center justify-between">
                      <div className="text-[11px] text-slate-400">
                        Tap swap to pull something else from the local well.
                      </div>

                      <button
                        type="button"
                        onClick={() => swapSegment(seg.role, idx)}
                        className="px-3 py-1 rounded-full text-[11px] border border-indigo-300/70 bg-indigo-400/10 text-indigo-100 hover:bg-indigo-400/20 transition"
                      >
                        Swap {seg.role}
                      </button>
                    </div>

                    {/* Map embed */}
                    <div className="mt-3">
                      <div className="overflow-hidden rounded-lg border border-white/10 bg-black/40">
                        <iframe
                          title={`map-${idx}`}
                          src={buildMapsEmbedUrl(seg.title, seg.where)}
                          loading="lazy"
                          referrerPolicy="no-referrer-when-downgrade"
                          className="w-full h-32"
                        />
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            <div className="mt-2 text-xs text-slate-300">
              This plan blends food, activities, museums, and night energy based on your vibe and date. Swap anything — everything links out.
            </div>
          </motion.section>
        )}

        {/* Divider */}
        {smartPlan && results.length > 0 && (
          <motion.div
            className="mt-10 mb-6 h-px bg-gradient-to-r from-transparent via-slate-300/60 to-transparent"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          />
        )}

        {/* Other Things Reebs Found */}
        {results.length > 0 && (
          <section className="pb-10">
            <h2 className="text-xl md:text-2xl font-semibold mt-4 mb-4 tracking-tight">
              Other things Reebs found for that window
            </h2>

            <div className="grid md:grid-cols-2 gap-5">
              {results.slice(0, 6).map((e) => {
                const descriptionParts = [];
                if (e.category) descriptionParts.push(e.category);
                if (e.tags && e.tags.length) {
                  descriptionParts.push(e.tags.slice(0, 3).join(" • "));
                }
                const description = descriptionParts.join(" · ");

                return (
                  <motion.div
                    key={`${e.source}-${e.id}`}
                    className="bg-white/7 p-5 rounded-2xl border border-white/12 hover:bg-white/10 hover:border-white/20 transition shadow-[0_14px_35px_rgba(0,0,0,0.6)] backdrop-blur-xl"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <h3 className="font-medium text-[15px] leading-snug text-white">
                          {e.title}
                        </h3>
                        {description && (
                          <p className="mt-1 text-xs text-slate-300">
                            {description}
                          </p>
                        )}
                      </div>

                      <span className="text-[10px] bg-black/50 px-2 py-1 rounded-full uppercase tracking-[0.16em] text-slate-200 whitespace-nowrap">
                        {e.source}
                      </span>
                    </div>

                    <p className="text-slate-200 mt-2 text-xs">
                      {e.where || "Boston, MA"}
                    </p>

                    <div className="mt-3 text-xs flex items-center gap-2 flex-wrap text-slate-100/90">
                      <span className="opacity-80">
                        {e.start
                          ? `${formatEventDate(e.start)} ·`
                          : "Flexible time ·"}
                      </span>

                      <span className="font-medium">{e.price || "Free"}</span>

                      <div className="flex items-center gap-3 ml-auto">
                        {e.url && (
                          <a
                            href={e.url}
                            target="_blank"
                            rel="noreferrer"
                            className="underline text-slate-200 hover:text-white"
                          >
                            Details
                          </a>
                        )}

                        <a
                          href={buildMapsSearchUrl(e.title, e.where)}
                          target="_blank"
                          rel="noreferrer"
                          className="underline text-slate-200/80 hover:text-white"
                        >
                          Maps
                        </a>

                        {smartPlan && (
                          <button
                            type="button"
                            onClick={() => handleAddToPlan(e)}
                            className="px-2.5 py-1 rounded-full border border-emerald-300/70 bg-emerald-400/10 text-[11px] text-emerald-100 hover:bg-emerald-400/20 transition"
                          >
                            Add to plan
                          </button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
