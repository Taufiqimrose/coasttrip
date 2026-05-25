import { get, set } from 'idb-keyval';
import { getCheckpointsForDay } from './checkpoints';
import type { CopilotEntry } from './copilot';

const PRIORITY: Record<string, number> = {
  incident: 1,
  gas_warning: 2,
  food: 3,
  narration: 4,
  view_point: 5,
};

const TTL_24H = 24 * 60 * 60 * 1000;
const TTL_30M = 30 * 60 * 1000;

interface CachedData<T> {
  data: T;
  timestamp: number;
}

async function getCached<T>(key: string, ttlMs: number): Promise<T | null> {
  try {
    const cached = await get<CachedData<T>>(key);
    if (!cached) return null;
    if (Date.now() - cached.timestamp > ttlMs) return null;
    return cached.data;
  } catch {
    return null;
  }
}

async function setCache<T>(key: string, data: T): Promise<void> {
  try {
    await set(key, { data, timestamp: Date.now() });
  } catch {
    // IndexedDB quota exceeded or unavailable -- silent fallback
  }
}

function transformCheckpoints(dayIndex: number): CopilotEntry[] {
  return getCheckpointsForDay(dayIndex).map((cp, i) => ({
    id: `checkpoint-${dayIndex}-${i}`,
    type: 'narration' as const,
    title: cp.name,
    message: cp.note,
    lat: cp.lat,
    lng: cp.lng,
    radiusMi: 5,
    priority: PRIORITY.narration,
  }));
}

export function transformGasResponse(
  data: { stops?: Array<{ name: string; lat: number; lng: number; brand?: string; reason?: string }> },
  dayIndex: number
): CopilotEntry[] {
  if (!data.stops || !Array.isArray(data.stops)) return [];
  return data.stops.map((stop, i) => ({
    id: `gas-${dayIndex}-${i}`,
    type: 'gas_warning' as const,
    title: stop.name,
    message: stop.reason || `${stop.brand || 'Gas'} station ahead`,
    lat: stop.lat,
    lng: stop.lng,
    radiusMi: 2,
    priority: PRIORITY.gas_warning,
  }));
}

export function transformFoodResponse(
  data: { options?: Array<{ name: string; lat: number; lng: number; why_recommend?: string }> },
  dayIndex: number
): CopilotEntry[] {
  if (!data.options || !Array.isArray(data.options)) return [];
  return data.options.map((opt, i) => ({
    id: `food-${dayIndex}-${i}`,
    type: 'food' as const,
    title: opt.name,
    message: opt.why_recommend || 'Recommended stop',
    lat: opt.lat,
    lng: opt.lng,
    radiusMi: 2,
    priority: PRIORITY.food,
  }));
}

export function transformIncidents(
  incidents: Array<{ id: string; begin_lat: number | null; begin_lng: number | null; severity?: string; llm_summary?: string; route?: string }>
): CopilotEntry[] {
  return incidents
    .filter((inc) => inc.begin_lat != null && inc.begin_lng != null)
    .map((inc) => ({
      id: `incident-${inc.id}`,
      type: 'incident' as const,
      title: `${inc.severity === 'block' ? 'Closure' : 'Alert'} on ${inc.route || 'route'}`,
      message: inc.llm_summary || 'Highway incident ahead. Check conditions.',
      lat: inc.begin_lat!,
      lng: inc.begin_lng!,
      radiusMi: 10,
      priority: PRIORITY.incident,
    }));
}

async function fetchWithFallback<T>(
  cacheKey: string,
  ttlMs: number,
  fetcher: () => Promise<T>
): Promise<{ data: T; stale: boolean } | null> {
  const cached = await getCached<T>(cacheKey, ttlMs);
  if (cached) return { data: cached, stale: false };

  try {
    const fresh = await fetcher();
    await setCache(cacheKey, fresh);
    return { data: fresh, stale: false };
  } catch {
    const stale = await getCached<T>(cacheKey, Infinity);
    if (stale) return { data: stale, stale: true };
    return null;
  }
}

export async function loadCopilotScript(dayIndex: number): Promise<{
  entries: CopilotEntry[];
  stale: boolean;
}> {
  if (dayIndex === 2) return { entries: [], stale: false };

  const checkpointEntries = transformCheckpoints(dayIndex);
  let stale = false;

  const gasResult = await fetchWithFallback(
    `copilot-gas-${dayIndex}`,
    TTL_24H,
    async () => {
      const res = await fetch('/api/agents/gas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ day_index: dayIndex }),
      });
      if (!res.ok) throw new Error('Gas agent failed');
      return res.json();
    }
  );

  const foodParams = dayIndex === 1
    ? { lat: 35.28, lng: -120.66, radius_mi: 10, preference: 'fast', meal: 'lunch', party_size: 3 }
    : { lat: 35.99, lng: -119.96, radius_mi: 10, preference: 'fast', meal: 'lunch', party_size: 3 };

  const foodResult = await fetchWithFallback(
    `copilot-food-${dayIndex}`,
    TTL_24H,
    async () => {
      const res = await fetch('/api/agents/food', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(foodParams),
      });
      if (!res.ok) throw new Error('Food agent failed');
      return res.json();
    }
  );

  const incidentResult = await fetchWithFallback(
    'copilot-incidents',
    TTL_30M,
    async () => {
      const res = await fetch('/api/incidents');
      if (!res.ok) throw new Error('Incidents fetch failed');
      return res.json();
    }
  );

  if (gasResult?.stale || foodResult?.stale || incidentResult?.stale) stale = true;

  const gasEntries = gasResult ? transformGasResponse(gasResult.data, dayIndex) : [];
  const foodEntries = foodResult ? transformFoodResponse(foodResult.data, dayIndex) : [];
  const incidentEntries = incidentResult ? transformIncidents(incidentResult.data) : [];

  return {
    entries: [...checkpointEntries, ...gasEntries, ...foodEntries, ...incidentEntries],
    stale,
  };
}

export function transformDroneStops(
  stops: Array<{ id?: string; name: string; lat: number; lng: number; metadata?: Record<string, unknown> }>,
  dayIndex: number
): CopilotEntry[] {
  return stops
    .filter((s) => (s.metadata as Record<string, unknown>)?.drone_allowed === 'yes')
    .map((s) => ({
      id: `drone-${dayIndex}-${s.id ?? s.name}`,
      type: 'view_point' as const,
      title: s.name,
      message: 'Drone-approved viewpoint ahead',
      lat: s.lat,
      lng: s.lng,
      radiusMi: 1,
      priority: PRIORITY.view_point,
    }));
}

export async function preloadCopilotData(dayIndexes: number[]): Promise<void> {
  await Promise.allSettled(dayIndexes.map((d) => loadCopilotScript(d)));
}
