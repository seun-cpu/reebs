// server/locationEngine.js
// Lightweight geo / cluster logic for Reebs.
// Goal: avoid wild travel (e.g., Boston → Springfield) in short windows
// without requiring every spot to have lat/lng.

export const CLUSTERS = {
  "boston-core": {
    id: "boston-core",
    label: "Boston core",
    // Rough centroid; you can tweak later if you want.
    lat: 42.355,
    lng: -71.06,
  },
  "cambridge-somerville": {
    id: "cambridge-somerville",
    label: "Cambridge / Somerville",
    lat: 42.38,
    lng: -71.10,
  },
  "nearby-ring": {
    id: "nearby-ring",
    label: "Greater Boston ring",
    lat: 42.38,
    lng: -71.15,
  },
  "outer-ma": {
    id: "outer-ma",
    label: "Outer Massachusetts / beyond",
    lat: 42.18,
    lng: -71.80,
  },
};

// City → cluster map (lowercased keys)
const CITY_TO_CLUSTER = {
  // Boston & close-by neighborhoods (many of these appear as "Boston" already)
  "boston": "boston-core",
  "charlestown": "boston-core",
  "east boston": "boston-core",
  "eastie": "boston-core",
  "south boston": "boston-core",
  "southie": "boston-core",
  "brighton": "boston-core",
  "allston": "boston-core",
  "jamaica plain": "boston-core",
  "roxbury": "boston-core",
  "dorchester": "boston-core",
  "back bay": "boston-core",
  "fenway": "boston-core",
  "seaport": "boston-core",
  "north end": "boston-core",
  "west end": "boston-core",

  // Cambridge / Somerville
  "cambridge": "cambridge-somerville",
  "somerville": "cambridge-somerville",

  // Nearby ring: basically "easy-ish" to reach from the core
  "brookline": "nearby-ring",
  "newton": "nearby-ring",
  "malden": "nearby-ring",
  "everett": "nearby-ring",
  "medford": "nearby-ring",
  "chelsea": "nearby-ring",
  "waltham": "nearby-ring",
  "burlington": "nearby-ring",
  "quincy": "nearby-ring",
  "charlestown": "nearby-ring",
  "foxboro": "nearby-ring",
  "foxborough": "nearby-ring",
  "peabody": "nearby-ring",
  "tewksbury": "nearby-ring",
  "andover": "nearby-ring",
  "north andover": "nearby-ring",
  "beverly": "nearby-ring",
  "medford": "nearby-ring",
  "everett": "nearby-ring",
  "malden": "nearby-ring",
  "medford": "nearby-ring",
  "burlington": "nearby-ring",
  "charlestown": "nearby-ring",
  "watertown": "nearby-ring",
  "winthrop": "nearby-ring",

  // Everything else we treat as further out
  "worcester": "outer-ma",
  "springfield": "outer-ma",
  "plymouth": "outer-ma",
  "cape cod": "outer-ma",
  "west dennis": "outer-ma",
  "rockland": "outer-ma",
  "raynham": "outer-ma",
  "northboro": "outer-ma",
  "northborough": "outer-ma",
  "gloucester": "outer-ma",
  "achushnet": "outer-ma",
  "acushnet": "outer-ma",
  "taunton": "outer-ma",
  "lynn": "outer-ma",
  "west dennis": "outer-ma",
};

// Adjacency: which clusters are considered "near" each other.
const ADJACENT_CLUSTERS = {
  "boston-core": new Set(["cambridge-somerville", "nearby-ring"]),
  "cambridge-somerville": new Set(["boston-core", "nearby-ring"]),
  "nearby-ring": new Set(["boston-core", "cambridge-somerville", "outer-ma"]),
  "outer-ma": new Set(["nearby-ring"]),
};

// Normalize a string helper
function norm(str) {
  return (str || "").toString().trim().toLowerCase();
}

/**
 * Infer a base cluster from the user-entered location string.
 * This is used as the “home base” for the plan.
 */
export function inferBaseCluster(locationString) {
  const text = norm(locationString);

  if (!text) return "boston-core";

  // If it's a 5-digit zip, treat 021xx as Boston core, otherwise nearby ring.
  const zipMatch = text.match(/\b(\d{5})\b/);
  if (zipMatch) {
    const zip = zipMatch[1];
    if (zip.startsWith("021")) return "boston-core";
    return "nearby-ring";
  }

  // Try to match any known city name inside the string.
  for (const [city, clusterId] of Object.entries(CITY_TO_CLUSTER)) {
    if (text.includes(city)) {
      return clusterId;
    }
  }

  // Fallback: assume Boston core
  return "boston-core";
}

/**
 * Assign a cluster to an individual place / event.
 * Expects an object with city/where and optional lat/lng.
 * Works for:
 *  - local spots (where = spot.city)
 *  - museums
 *  - Ticketmaster / BostonCalendar events (where is usually a venue / area)
 */
export function assignClusterForPlace(place, fallbackClusterId = "boston-core") {
  const cityText = norm(place.city);
  const whereText = norm(place.where);

  // 1) If city is explicitly mapped
  if (cityText && CITY_TO_CLUSTER[cityText]) {
    return CITY_TO_CLUSTER[cityText];
  }

  // 2) If "where" string includes a known city word
  for (const [city, clusterId] of Object.entries(CITY_TO_CLUSTER)) {
    if (whereText.includes(city)) {
      return clusterId;
    }
  }

  // 3) If we get here, use the provided fallback
  return fallbackClusterId;
}

/**
 * Given a base cluster & total window hours, return which clusters are allowed.
 * - Very short window: stay in the same cluster.
 * - Medium window: same + adjacent clusters.
 * - Long window: we allow everything (returns null to mean “no restriction”).
 */
export function getAllowedClustersForWindow(baseClusterId, totalHours) {
  if (!totalHours || !isFinite(totalHours) || totalHours <= 0) {
    // No time window → don't restrict
    return null;
  }

  const base = baseClusterId || "boston-core";
  const directNeighbors = ADJACENT_CLUSTERS[base] || new Set();

  // Under ~2 hours → do NOT move clusters
  if (totalHours <= 2) {
    return new Set([base]);
  }

  // 2–3.5 hours → base + immediate neighbors
  if (totalHours <= 3.5) {
    return new Set([base, ...directNeighbors]);
  }

  // 3.5–5 hours → base + neighbors + neighbors-of-neighbors
  if (totalHours <= 5) {
    const result = new Set([base, ...directNeighbors]);
    for (const neighbor of directNeighbors) {
      const neighNeighbors = ADJACENT_CLUSTERS[neighbor] || new Set();
      for (const nn of neighNeighbors) {
        result.add(nn);
      }
    }
    return result;
  }

  // >5 hours → allow everything
  return null;
}
