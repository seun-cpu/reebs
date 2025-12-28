// server/plan.js
import { getTicketmasterEvents } from "./ticketmaster.js";
import { getLocalSpotsByLocation } from "./localSpots.js";

export async function buildSmartPlan(req, res) {
  const {
    location = "Boston",
    budget = 50,
    startTime,
    endTime,
    mood,
    prompt,
    age,
  } = req.body;

  try {
    /* --------------------------
       1. GET SOURCES
    -------------------------- */
    const tmEvents = await getTicketmasterEvents(location);
    const localSpots = getLocalSpotsByLocation(location);

    // Normalize pricing (convert $, $$, $$$ to numbers)
    const priceToNum = (p) => {
      if (!p) return 20;
      if (p.startsWith("$") && p.length === 1) return 15;
      return p.length === 2 ? 30 : p.length === 3 ? 50 : 80;
    };

    /* --------------------------
       2. FILTER BY TIME (if provided)
    -------------------------- */
    const withinWindow = (ev) => {
      if (!startTime || !endTime || !ev.start) return true;
      const t = new Date(ev.start).toTimeString().slice(0, 5);
      return t >= startTime && t <= endTime;
    };

    const filteredTM = tmEvents.filter(withinWindow);

    /* --------------------------
       3. CORE SELECTION LOGIC
       Always produce: 
       - 1 restaurant
       - 1 main activity
       - 1 optional nightlife (if time allows)
    -------------------------- */

    const restaurants = localSpots.filter((s) =>
      ["restaurant", "food", "dinner"].some((tag) =>
        s.category.toLowerCase().includes(tag)
      )
    );

    const activities = [
      ...filteredTM.map((e) => ({ ...e, isEvent: true })),
      ...localSpots.filter((s) =>
        ["activity", "fun", "karaoke", "paint"].some((tag) =>
          s.category.toLowerCase().includes(tag)
        )
      ),
    ];

    const nightlife = localSpots.filter((s) =>
      ["night", "club", "bar"].some((t) =>
        s.category.toLowerCase().includes(t)
      )
    );

    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

    const seg1 = pick(restaurants) || pick(localSpots);
    const seg2 = pick(activities);
    const seg3 =
      startTime && endTime && endTime >= "21:00"
        ? pick(nightlife)
        : null;

    const segments = [seg1, seg2, seg3].filter(Boolean);

    /* --------------------------
       4. BUILD SMART PLAN OBJECT
    -------------------------- */

    const estimatedTotal = segments.reduce((sum, s) => {
      return sum + priceToNum(s.price || "$$");
    }, 0);

    const roles = ["Dinner", "Activity", "Nightlife"];

    const plan = {
      title: mood
        ? `${mood} Night in ${location}`
        : `Vibes in ${location}`,
      budget,
      mood: mood || "Chill + Social",
      timeWindowLabel:
        startTime && endTime
          ? `${startTime}–${endTime}`
          : "Flexible",
      estimatedTotal,
      estimatedWalk: Math.floor(Math.random() * 20) + 5, // 5–25min
      segments: segments.map((s, i) => ({
        role: roles[i],
        title: s.title,
        category: s.category,
        where: s.where,
        price: s.price,
        url: s.url,
      })),
    };

    return res.json({ plan, events: filteredTM.slice(0, 10) });
  } catch (err) {
    console.error("Plan failed:", err);
    return res.json({
      plan: null,
      events: [],
    });
  }
}
