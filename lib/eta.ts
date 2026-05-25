'use client';

import { haversine } from './copilot';

interface EtaDestination {
  id: string;
  lat: number;
  lng: number;
}

const etaCache = new Map<string, { etaMap: Map<string, number>; timestamp: number }>();
const CACHE_TTL_MS = 5 * 60 * 1000;

function formatDuration(seconds: number): string {
  const mins = Math.round(seconds / 60);
  if (mins < 1) return '< 1 min away';
  if (mins < 60) return `~${mins} min from now`;
  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;
  if (rem === 0) return `~${hrs} hr from now`;
  return `~${hrs} hr ${rem} min from now`;
}

function cacheKey(lat: number, lng: number): string {
  return `${Math.round(lat * 100)},${Math.round(lng * 100)}`;
}

function haversineFallback(
  origin: { lat: number; lng: number },
  destinations: EtaDestination[]
): Map<string, string> {
  const AVG_SPEED_MPH = 45;
  const result = new Map<string, string>();
  for (const dest of destinations) {
    const distMi = haversine(origin.lat, origin.lng, dest.lat, dest.lng);
    const seconds = (distMi / AVG_SPEED_MPH) * 3600;
    result.set(dest.id, formatDuration(seconds));
  }
  return result;
}

export async function fetchETAs(
  origin: { lat: number; lng: number },
  destinations: EtaDestination[]
): Promise<Map<string, string>> {
  if (destinations.length === 0) return new Map();

  const key = cacheKey(origin.lat, origin.lng);
  const cached = etaCache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    const result = new Map<string, string>();
    for (const dest of destinations) {
      const seconds = cached.etaMap.get(dest.id);
      if (seconds != null) result.set(dest.id, formatDuration(seconds));
    }
    if (result.size === destinations.length) return result;
  }

  const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
  if (!token) return haversineFallback(origin, destinations);

  const MAX_PER_BATCH = 24;
  const allDurations = new Map<string, number>();

  for (let i = 0; i < destinations.length; i += MAX_PER_BATCH) {
    const batch = destinations.slice(i, i + MAX_PER_BATCH);
    const coords = [
      `${origin.lng},${origin.lat}`,
      ...batch.map((d) => `${d.lng},${d.lat}`),
    ].join(';');

    const destIndices = batch.map((_, idx) => idx + 1).join(';');

    try {
      const res = await fetch(
        `https://api.mapbox.com/directions-matrix/v1/mapbox/driving/${coords}?sources=0&destinations=${destIndices}&access_token=${token}`
      );
      if (!res.ok) throw new Error(`Mapbox API ${res.status}`);

      const data = await res.json();
      const durations: (number | null)[] = data.durations?.[0] ?? [];

      batch.forEach((dest, idx) => {
        const dur = durations[idx];
        if (dur != null && dur > 0) allDurations.set(dest.id, dur);
      });
    } catch {
      return haversineFallback(origin, destinations);
    }
  }

  etaCache.set(key, { etaMap: allDurations, timestamp: Date.now() });

  const result = new Map<string, string>();
  for (const dest of destinations) {
    const seconds = allDurations.get(dest.id);
    if (seconds != null) {
      result.set(dest.id, formatDuration(seconds));
    } else {
      const distMi = haversine(origin.lat, origin.lng, dest.lat, dest.lng);
      result.set(dest.id, formatDuration((distMi / 45) * 3600));
    }
  }
  return result;
}
