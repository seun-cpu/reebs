import fetch from "node-fetch";

const urls = [
  "https://www.meetboston.com/events/?format=json",
  "https://www.meetboston.com/events/today/?format=json",
  "https://www.meetboston.com/events/?view=grid&format=json",
  "https://www.meetboston.com/events/calendar/?format=json",
  "https://www.meetboston.com/api/events/",
];

async function testURLs() {
  for (const url of urls) {
    console.log("\n🔍 Testing:", url);

    try {
      const res = await fetch(url, {
        headers: {
          "User-Agent": "Mozilla/5.0",
          "Accept": "application/json,text/html",
        },
      });

      console.log("Status:", res.status);

      const text = await res.text();

      try {
        const json = JSON.parse(text);
        console.log("✅ JSON detected! Keys:", Object.keys(json));
      } catch {
        console.log("❌ Not JSON. Length:", text.length);
        console.log("Preview:", text.slice(0, 300));
      }

    } catch (err) {
      console.log("❌ Error:", err.message);
    }
  }
}

testURLs();
