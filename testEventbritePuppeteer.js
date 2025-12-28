import puppeteer from "puppeteer";

async function scrapeEventbriteBoston() {
  const url = "https://www.eventbrite.com/d/ma--boston/events/";

  const browser = await puppeteer.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  const page = await browser.newPage();

  await page.setUserAgent(
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 " +
      "(KHTML, like Gecko) Chrome/118.0.5993.70 Safari/537.36"
  );

  await page.goto(url, { waitUntil: "networkidle2", timeout: 60000 });

  // Wait for cards to appear
  await page.waitForSelector(".search-event-card-wrapper", { timeout: 20000 }).catch(() => {});

  const events = await page.evaluate(() => {
    const cards = document.querySelectorAll(".search-event-card-wrapper");
    const results = [];

    cards.forEach(card => {
      const title = card.querySelector(".eds-event-card__formatted-name--is-clamped")?.innerText.trim();
      const date = card.querySelector(".eds-event-card-content__sub-title")?.innerText.trim();
      const location = card.querySelector(".card-text--truncated__one")?.innerText.trim();

      const link = card.querySelector("a")?.href;

      if (title) {
        results.push({
          title,
          date,
          location,
          link,
        });
      }
    });

    return results;
  });

  console.log("Scraped Events:", events);
  console.log("Total extracted:", events.length);

  await browser.close();
}

scrapeEventbriteBoston();
