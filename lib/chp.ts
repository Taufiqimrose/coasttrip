import { XMLParser } from 'fast-xml-parser';

export interface ChpIncident {
  id: string;
  type: string;
  location: string;
  lat: number;
  lng: number;
  description: string;
  logDetails: string;
}

const CHP_KML_URL = 'https://quickmap.dot.ca.gov/data/chp-only.kml';

export async function fetchChpKml(): Promise<ChpIncident[]> {
  const res = await fetch(CHP_KML_URL, { next: { revalidate: 0 } });
  if (!res.ok) return [];

  const text = await res.text();
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: '@_',
  });

  const kml = parser.parse(text);
  const placemarks = extractPlacemarks(kml);
  const incidents: ChpIncident[] = [];

  for (const pm of placemarks) {
    const name = String(pm.name || pm.Name || '');
    const desc = String(pm.description || pm.Description || '');
    const coords = extractCoords(pm);

    if (!coords) continue;

    const idMatch = name.match(/(\d{6}[A-Z]{2}\d+)/);
    const id = idMatch ? idMatch[1] : `chp-${name.slice(0, 20)}-${coords.lat}`;

    incidents.push({
      id,
      type: extractType(name),
      location: name,
      lat: coords.lat,
      lng: coords.lng,
      description: typeof desc === 'string' ? desc : '',
      logDetails: typeof desc === 'string' ? desc : '',
    });
  }

  return incidents;
}

function extractPlacemarks(obj: Record<string, unknown>): Record<string, unknown>[] {
  const results: Record<string, unknown>[] = [];

  function walk(node: unknown) {
    if (!node || typeof node !== 'object') return;
    const n = node as Record<string, unknown>;
    if (n.Placemark) {
      const pms = Array.isArray(n.Placemark) ? n.Placemark : [n.Placemark];
      results.push(...(pms as Record<string, unknown>[]));
    }
    for (const val of Object.values(n)) {
      if (val && typeof val === 'object') walk(val);
    }
  }

  walk(obj);
  return results;
}

function extractCoords(pm: Record<string, unknown>): { lat: number; lng: number } | null {
  const point = pm.Point as Record<string, unknown> | undefined;
  if (!point?.coordinates) return null;

  const coordStr = String(point.coordinates).trim();
  const parts = coordStr.split(',');
  if (parts.length < 2) return null;

  const lng = parseFloat(parts[0]);
  const lat = parseFloat(parts[1]);
  if (isNaN(lat) || isNaN(lng)) return null;

  return { lat, lng };
}

function extractType(name: string): string {
  const typePatterns = [
    /CLOSURE/i,
    /1183.*Collision/i,
    /1182.*Injury/i,
    /1179.*Non-Injury/i,
    /1125.*Traffic Hazard/i,
    /Sig Alert/i,
  ];

  for (const p of typePatterns) {
    if (p.test(name)) return name.match(p)?.[0] || name;
  }
  return name.split('-')[0]?.trim() || name;
}

export function filterByBbox(
  incidents: ChpIncident[],
  bbox: { minLat: number; maxLat: number; minLng: number; maxLng: number }
): ChpIncident[] {
  return incidents.filter(
    (i) => i.lat >= bbox.minLat && i.lat <= bbox.maxLat && i.lng >= bbox.minLng && i.lng <= bbox.maxLng
  );
}

// Bounding box covering the trip route (Sac to LA, wide enough for PCH + I-5)
export const TRIP_BBOX = {
  minLat: 33.5,
  maxLat: 39.0,
  minLng: -122.6,
  maxLng: -117.5,
};
