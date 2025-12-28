// server/bostoncentral.js
import fetch from "node-fetch";

export async function getBostonCentralEvents() {
  console.log("🎨 Fetching BostonCentral events...");

  const url = "https://www.bostoncentral.com/events.php";

  try {
    const html = await fetch(url).then(r => r.text());

    // find all table rows
    const rows = html.match(/<tr[^>]*>([\s\S]*?)<\/tr>/g) || [];

    let events = [];
    let i = 0;

    for (const row of rows) {
      // extract title
      const titleMatch = row.match(/class='event-title'[^>]*>(.*?)<\/a>/);
      if (!titleMatch) continue;

      const hrefMatch = row.match(/class='event-title'[^>]*href='(.*?)'/);
      const locationMatch = row.match(/class="event-location-row"[^>]*>(.*?)<\/td>/);
      const priceMatch = row.match(/class='event-currency-row'[^>]*>(.*?)<\/td>/);

      const title = titleMatch[1];
      const url = hrefMatch ? "https://www.bostoncentral.com" + hrefMatch[1] : null;
      const where = locationMatch ? locationMatch[1] : "Boston";
      const price = priceMatch ? priceMatch[1].replace(/&nbsp;/g, "").trim() : "Unknown";

      events.push({
        id: `bc-${i++}`,
        title,
        start: null,
        where,
        url,
        price,
        category: "Event",
        tags: ["BostonCentral"],
        image: null,
        source: "BostonCentral"
      });
    }

    console.log(`🎉 BostonCentral extracted: ${events.length} events`);
    return events;

  } catch (err) {
    console.error("❌ BostonCentral scraper error:", err.message);
    return [];
  }
}
