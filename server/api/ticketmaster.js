import fetch from "node-fetch";
import * as cheerio from "cheerio";

export async function getDo617Events() {
  try {
    console.log("🎸 Fetching Do617...");

    const url = "https://dothebay.com/boston";
    const html = await fetch(url).then(r => r.text());
    const $ = cheerio.load(html);

    const events = [];

    $(".EventCard").each((i, el) => {
      const title = $(el).find(".EventCard__EventInfo__EventTitle").text().trim();
      if (!title) return;

      const date = $(el).find(".EventCard__EventInfo__EventDate").text().trim();
      const link = $(el).find(".EventCard__EventInfo a").attr("href");

      events.push({
        id: link || `do617-${i}`,
        title,
        start: date,
        where: "Boston",
        url: link ? `https://dothebay.com${link}` : null,
        category: "Local Event",
        source: "Do617",
      });
    });

    console.log(`🎉 DO617 events found: ${events.length}`);
    return events;

  } catch (err) {
    console.error("❌ Do617 scrape error:", err.message);
    return [];
  }
}
