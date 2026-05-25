const API_KEY = process.env.GOOGLE_PLACES_API_KEY || '';
const BASE_URL = 'https://places.googleapis.com/v1';

export interface PlaceMatch {
  googlePlaceId: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  photoRef: string | null;
  rating: number | null;
  reviewCount: number | null;
  openNow: boolean | null;
}

export async function textSearch(
  query: string,
  locationBias: { lat: number; lng: number; radiusM?: number }
): Promise<PlaceMatch | null> {
  if (!API_KEY) return null;

  const res = await fetch(`${BASE_URL}/places:searchText`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': API_KEY,
      'X-Goog-FieldMask': 'places.id,places.displayName,places.formattedAddress,places.location,places.photos,places.rating,places.userRatingCount,places.currentOpeningHours',
    },
    body: JSON.stringify({
      textQuery: query,
      locationBias: {
        circle: {
          center: { latitude: locationBias.lat, longitude: locationBias.lng },
          radius: locationBias.radiusM || 50000,
        },
      },
      maxResultCount: 1,
    }),
  });

  if (!res.ok) return null;

  const data = await res.json();
  const place = data.places?.[0];
  if (!place) return null;

  return {
    googlePlaceId: place.id,
    name: place.displayName?.text || query,
    address: place.formattedAddress || '',
    lat: place.location?.latitude || locationBias.lat,
    lng: place.location?.longitude || locationBias.lng,
    photoRef: place.photos?.[0]?.name || null,
    rating: place.rating || null,
    reviewCount: place.userRatingCount || null,
    openNow: place.currentOpeningHours?.openNow ?? null,
  };
}

export async function enrichCandidates(
  candidates: Array<{ name: string; lat: number; lng: number }>,
  maxResults: number = 6
): Promise<PlaceMatch[]> {
  const results = await Promise.allSettled(
    candidates.map((c) =>
      textSearch(c.name, { lat: c.lat, lng: c.lng, radiusM: 20000 })
    )
  );

  const matched: PlaceMatch[] = [];
  for (const result of results) {
    if (result.status === 'fulfilled' && result.value) {
      matched.push(result.value);
      if (matched.length >= maxResults) break;
    }
  }

  return matched;
}

export function photoProxyUrl(photoRef: string, maxHeight: number = 400): string {
  return `/api/places/photo?ref=${encodeURIComponent(photoRef)}&maxHeight=${maxHeight}`;
}
