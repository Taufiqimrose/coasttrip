export interface RouteGeoJson {
  [key: string]: unknown;
  type: 'FeatureCollection';
  features: Array<{
    type: 'Feature';
    properties: Record<string, string>;
    geometry: { type: 'LineString'; coordinates: [number, number][] };
  }>;
}

// Simplified PCH route: Sacramento -> SF -> Santa Cruz -> Monterey -> Big Sur -> SLO -> Santa Barbara -> LA
export const DAY1_ROUTE: RouteGeoJson = {
  type: 'FeatureCollection',
  features: [{
    type: 'Feature',
    properties: { name: 'Day 1: Sac → LA via PCH' },
    geometry: {
      type: 'LineString',
      coordinates: [
        [-121.4944, 38.5816], // Sacramento
        [-121.90, 38.35],
        [-122.03, 38.00],
        [-122.27, 37.80],
        [-122.42, 37.77], // San Francisco
        [-122.47, 37.63],
        [-122.33, 37.35],
        [-122.08, 37.05],
        [-122.03, 36.97], // Santa Cruz
        [-121.89, 36.60],
        [-121.90, 36.55], // Monterey
        [-121.92, 36.51], // Carmel
        [-121.90, 36.37], // Bixby Bridge
        [-121.85, 36.24], // Big Sur
        [-121.47, 35.97], // Ragged Point
        [-121.12, 35.66],
        [-120.66, 35.28], // San Luis Obispo
        [-120.46, 34.95],
        [-120.10, 34.67],
        [-119.85, 34.45],
        [-119.70, 34.42], // Santa Barbara
        [-119.20, 34.28],
        [-118.88, 34.15],
        [-118.55, 34.05],
        [-118.24, 34.05], // Los Angeles
      ],
    },
  }],
};

// I-5 return route: LA -> Sacramento
export const DAY3_ROUTE: RouteGeoJson = {
  type: 'FeatureCollection',
  features: [{
    type: 'Feature',
    properties: { name: 'Day 3: LA → Sac via I-5' },
    geometry: {
      type: 'LineString',
      coordinates: [
        [-118.24, 34.05], // Los Angeles
        [-118.39, 34.29],
        [-118.52, 34.47], // Santa Clarita
        [-118.63, 34.73], // Castaic / Grapevine
        [-118.97, 34.95], // Tejon Pass
        [-119.27, 35.11],
        [-119.40, 35.35], // Buttonwillow
        [-119.71, 35.66],
        [-119.96, 35.99], // Kettleman City
        [-120.22, 36.33],
        [-120.42, 36.73],
        [-120.72, 37.10],
        [-121.08, 37.52],
        [-121.29, 37.95], // Stockton
        [-121.40, 38.25],
        [-121.49, 38.58], // Sacramento
      ],
    },
  }],
};

export function getRouteForDay(dayIndex: number): RouteGeoJson | null {
  if (dayIndex === 1) return DAY1_ROUTE;
  if (dayIndex === 3) return DAY3_ROUTE;
  return null; // Day 2 is LA-only, no driving route
}
