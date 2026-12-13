// Loads full-extent historical political boundaries (derived from the
// historical-basemaps dataset, CC-BY-SA) that are bundled under
// public/historical-basemaps/. These give real imperial extents per era so the
// map reads as a historical atlas rather than a few isolated core polygons.

export interface WorldFeatureProps {
  name: string;
  islamic: boolean;
}

export interface WorldFeature {
  type: "Feature";
  properties: WorldFeatureProps;
  geometry: GeoJSON.Geometry;
}

export interface WorldBasemap {
  type: "FeatureCollection";
  year: number;
  features: WorldFeature[];
}

// Years for which a bundled snapshot exists (ascending).
export const BASEMAP_YEARS = [
  600, 700, 800, 900, 1000, 1100, 1200, 1300, 1400, 1500, 1530, 1600, 1700, 1800, 1900,
];

/** Returns the bundled snapshot year nearest to the requested year (ties round up). */
export function nearestBasemapYear(year: number): number {
  let best = BASEMAP_YEARS[0];
  let bestDist = Infinity;
  for (const y of BASEMAP_YEARS) {
    const d = Math.abs(y - year);
    if (d < bestDist || (d === bestDist && y > best)) {
      best = y;
      bestDist = d;
    }
  }
  return best;
}

const cache = new Map<number, WorldBasemap>();

/** Fetches (and caches) the bundled snapshot for an exact basemap year. */
export async function loadWorldBasemap(year: number): Promise<WorldBasemap | null> {
  const snapYear = nearestBasemapYear(year);
  const cached = cache.get(snapYear);
  if (cached) return cached;
  try {
    const res = await fetch(`/historical-basemaps/world_${snapYear}.json`);
    if (!res.ok) return null;
    const data = (await res.json()) as WorldBasemap;
    cache.set(snapYear, data);
    return data;
  } catch {
    return null;
  }
}

// Pinned colors for the major Islamic empires so the palette stays coherent with
// the rest of the atlas; everything else falls back to a deterministic pick.
const PINNED: Array<{ match: RegExp; fill: string; stroke: string }> = [
  { match: /umayyad/i, fill: "#0E8F8F", stroke: "#0A6E6E" },
  { match: /abbasid/i, fill: "#C79A3A", stroke: "#9A7325" },
  { match: /fatimid/i, fill: "#8B3FB0", stroke: "#6B2E89" },
  { match: /c[oó]rdoba|andalus|umayyad of c/i, fill: "#2E8B57", stroke: "#1F6B40" },
  { match: /samanid/i, fill: "#2D7DC9", stroke: "#1F5E99" },
  { match: /buyid|buwayhid/i, fill: "#7A2E86", stroke: "#581F63" },
  { match: /ghaznavid|ghurid/i, fill: "#8C5E3C", stroke: "#6B4529" },
  { match: /seljuk|seljuq/i, fill: "#3A6FB0", stroke: "#2A5287" },
  { match: /ayyubid/i, fill: "#2F9A6A", stroke: "#217350" },
  { match: /mamluk/i, fill: "#C0433E", stroke: "#93302C" },
  { match: /almoravid|almohad|marinid|wattasid|zayyanid/i, fill: "#B4591F", stroke: "#8A4318" },
  { match: /hafsid/i, fill: "#A96A2B", stroke: "#824F20" },
  { match: /granada|nasrid/i, fill: "#3E9D6E", stroke: "#2C7351" },
  { match: /timurid/i, fill: "#7C3AED", stroke: "#5B21B6" },
  { match: /delhi|khilji|tughlaq|lodi|bahmani/i, fill: "#C23B63", stroke: "#962C4B" },
  { match: /ottoman/i, fill: "#A52A2A", stroke: "#7F1D1D" },
  { match: /safavid|afsharid|zand|qajar/i, fill: "#3F3BB0", stroke: "#2E2A87" },
  { match: /mughal/i, fill: "#D9731F", stroke: "#A8560F" },
  { match: /khanate|horde|khiva|bukara|kazan|crimean|sibir|astrakhan|chagatai|quazaq|kazakh/i, fill: "#6B7280", stroke: "#4B5563" },
  { match: /sokoto|tukular|zanzibar|utetera|sharif|saadi|idrisid|aghlabid/i, fill: "#9A6A2F", stroke: "#765023" },
];

const FALLBACK = [
  { fill: "#5C8A3A", stroke: "#446629" },
  { fill: "#B07A2E", stroke: "#875C22" },
  { fill: "#3E7E8C", stroke: "#2D5E69" },
  { fill: "#8B5A9E", stroke: "#6A4478" },
];

// Compacts a political name for an on-map label, e.g. "Emirate of Córdoba" ->
// "Córdoba", "Khanate of the Golden Horde" -> "Golden Horde".
export function shortenEmpireName(name: string): string {
  let n = name.trim();
  n = n.replace(/^(Emirate|Sultanate|Kingdom|Khanate|Caliphate|Empire|Dynasty)\s+of\s+the\s+/i, "");
  n = n.replace(/^(Emirate|Sultanate|Kingdom|Khanate|Caliphate|Empire|Dynasty)\s+of\s+/i, "");
  n = n.replace(/\s+(Caliphate|Emirate|Empire|Dynasty|Sultanate|Khanate|Emirates|dynasty)$/i, "");
  return n.trim() || name;
}

export function islamicEmpireColor(name: string): { fill: string; stroke: string } {
  for (const p of PINNED) {
    if (p.match.test(name)) return { fill: p.fill, stroke: p.stroke };
  }
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return FALLBACK[h % FALLBACK.length];
}
