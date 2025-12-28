// tools/geocodeLocalSpots.js
import fetch from "node-fetch";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { LOCAL_SPOTS } from "../localSpots.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/* ---------------------------------------
   SAFE GEOCODER (auto-retries + backoff)
---------------------------------------- */
async function geocode(name, city) {
  const q = encodeURIComponent(`${name}, ${city}, MA`);
  const url =
    `https://nominatim.openstreetmap.org/search` +
    `?q=${q}&format=json&limit=1&addressdetails=1&email=youremail@example.com`;

  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent": "Reebs-Geocoder/1.0 (https://reebs.app)",
      },
    });

    const text = await res.text();

    // If HTML → rate limit or block
    if (text.startsWith("<")) {
      console.log(`⏳ Rate-limited on "${name}" — retrying in 3s...`);
      await new Promise((r) => setTimeout(r, 3000));
      return await geocode(name, city);
    }

    const data = JSON.parse(text);

    if (!data.length) {
      console.log(`⚠️ No results for: ${name}, ${city}`);
      return null;
    }

    return {
      lat: Number(data[0].lat),
      lng: Number(data[0].lon),
    };
  } catch (err) {
    console.log(`❌ Error geocoding "${name}" — retrying in 3s…`);
    await new Promise((r) => setTimeout(r, 3000));
    return await geocode(name, city);
  }
}

/* ---------------------------------------
   MAIN SCRIPT
---------------------------------------- */
async function run() {
  const output = [];

  for (const spot of LOCAL_SPOTS) {
    console.log(`📍 Geocoding: ${spot.name} (${spot.city})...`);

    const coords = await geocode(spot.name, spot.city);

    output.push({
      ...spot,
      ...(coords || {}),
    });

    // throttle to respect OSM limits
    await new Promise((r) => setTimeout(r, 1600));
  }

  const outPath = path.join(__dirname, "localSpotsWithCoords.json");
  fs.writeFileSync(outPath, JSON.stringify(output, null, 2));

  console.log("✅ DONE! Saved geocoded file:");
  console.log(outPath);
}

run();
