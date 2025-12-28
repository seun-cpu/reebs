import fetch from "node-fetch";

/**
 * Patch.com HAS AN INTERNAL API 🎉
 * Example:
 * https://patch.com/api/v1/calendar?community=boston-ma
 *
 * It returns JSON — no HTML parsing needed.
 */
export async function getPatchEvents(location = "Boston") {
  try {
    console.log("📰 Fetching Patch.com events...");

    const community = location.toLowerCase().replace(/\s+/g, "-") + "-ma";

    const url = `https://patch.com/api/v1/calendar?community=${community}`;

    const res = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0",
        Accept: "application/json",
      },
    });

    const data = await res.json();

    if (!data?.calendarItems) {
      console.log("⚠️ Patch returned no events");
      return [];
    }

    console.log(`🎉 Patch events found: ${data.calendarItems.length}`);

    return data.calendarItems.map((ev, index) => {
      const start = ev.date || null;
      const title = ev.title || "Untitled";
      const url = ev.path ? `https://patch.com${ev.path}` : null;

      const where =
        ev.location?.displayName ||
        ev.location?.address1 ||
        ev.location?.address ||
        location;

      // Patch categories
      const tags = ev.tags || [];
      const category = tags[0] || "Event";

      // Patch sometimes has cost text
      const price = ev.cost || null;

      return {
        id: `patch-${ev.id || index}`,
        title,
        start,
        where,
        url,
        price,
        category,
        tags,
        image: ev.imageUrl || null, // NOT rendered in frontend but kept for future
        source: "Patch",
      };
    });
  } catch (err) {
    console.error("❌ Patch.com error:", err.message);
    return [];
  }
}
