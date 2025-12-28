// server/eventcrazy.js
import fetch from "node-fetch";
import * as cheerio from "cheerio";

export async function getEventCrazyEvents(city = "Boston") {
  console.log("🎪 Fetching EventCrazy events...");

  const url = `https://www.eventcrazy.com/search?q=${encodeURIComponent(city)}`;

  try {
    const html = await fetch(url).then(r => r.text());
    const $ = cheerio.load(html);

    let events = [];

    $(".search-result").each((i, el) => {
      const title = $(el).find(".event-title").text().trim();
      const link = $(el).find(".event-title a").attr("href");
      const date = $(el).find(".event-date").text().trim();
      const location = $(el).find(".event-location").text().trim();
      const img = $(el).find("img").attr("src");

      if (!title) return;

      events.push({
        id: `eventcrazy-${i}`,
        title,
        start: date || null,
        where: location || "Boston, MA",
        url: link ? `https://www.eventcrazy.com${link}` : null,
        image: img || null,
        price: "Unknown",
        category: "Event",
        tags: ["EventCrazy"],
        source: "EventCrazy"
      });
    });

    console.log(`🎪 EventCrazy extracted: ${events.length}`);

    return events;

  } catch (err) {
    console.error("❌ EventCrazy ERROR:", err.message);
    return [];
  }
}
