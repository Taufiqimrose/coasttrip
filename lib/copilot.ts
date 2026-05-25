import { useState, useCallback, useRef, useEffect } from 'react';

export interface CopilotEntry {
  id: string;
  type: 'incident' | 'gas_warning' | 'food' | 'narration' | 'view_point';
  title: string;
  message: string;
  lat: number;
  lng: number;
  radiusMi: number;
  priority: number;
}

export interface CopilotAlert extends CopilotEntry {
  distanceMi: number;
}

export interface CopilotState {
  currentAlert: CopilotAlert | null;
  alertQueue: CopilotAlert[];
  nextCheckpoint: { name: string; distanceMi: number } | null;
  isTracking: boolean;
  position: { lat: number; lng: number } | null;
}

type POIStatus = 'unseen' | 'active' | 'passed';

const EARTH_RADIUS_MI = 3959;
const AUTO_DISMISS_MS: Record<string, number> = {
  narration: 30_000,
  food: 30_000,
  view_point: 30_000,
  gas_warning: 60_000,
  incident: 0,
};

export function haversine(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return EARTH_RADIUS_MI * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function sortByPriority(alerts: CopilotAlert[]): CopilotAlert[] {
  return [...alerts].sort((a, b) => {
    if (a.priority !== b.priority) return a.priority - b.priority;
    return a.distanceMi - b.distanceMi;
  });
}

export function findNearestCheckpoint(
  entries: CopilotEntry[],
  lat: number,
  lng: number
): { name: string; distanceMi: number } | null {
  const checkpoints = entries.filter((e) => e.type === 'narration');
  if (checkpoints.length === 0) return null;

  let nearest: { name: string; distanceMi: number } | null = null;
  for (const cp of checkpoints) {
    const dist = haversine(lat, lng, cp.lat, cp.lng);
    if (!nearest || dist < nearest.distanceMi) {
      nearest = { name: cp.title, distanceMi: Math.round(dist * 10) / 10 };
    }
  }
  return nearest;
}

export function useCopilot(entries: CopilotEntry[]) {
  const [state, setState] = useState<CopilotState>({
    currentAlert: null,
    alertQueue: [],
    nextCheckpoint: null,
    isTracking: false,
    position: null,
  });

  const poiStatus = useRef<Map<string, POIStatus>>(new Map());
  const dismissTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const dismissCurrent = useCallback(() => {
    setState((prev) => {
      const queue = prev.alertQueue.slice(1);
      return {
        ...prev,
        currentAlert: queue[0] || null,
        alertQueue: queue,
      };
    });
  }, []);

  const onPositionUpdate = useCallback(
    (pos: { lat: number; lng: number }) => {
      setState((prev) => {
        const triggered: CopilotAlert[] = [];

        for (const entry of entries) {
          const dist = haversine(pos.lat, pos.lng, entry.lat, entry.lng);
          const status = poiStatus.current.get(entry.id) || 'unseen';

          if (dist <= entry.radiusMi) {
            if (status === 'unseen') {
              poiStatus.current.set(entry.id, 'active');
              triggered.push({ ...entry, distanceMi: Math.round(dist * 10) / 10 });
            }
          } else {
            if (status === 'active') {
              poiStatus.current.set(entry.id, 'passed');
            }
          }
        }

        const sorted = sortByPriority(triggered);
        const newQueue = [...prev.alertQueue, ...sorted];
        const nextAlert = prev.currentAlert || newQueue[0] || null;
        const queue = prev.currentAlert ? newQueue : newQueue.slice(1);

        const nearest = findNearestCheckpoint(
          entries.filter((e) => poiStatus.current.get(e.id) !== 'passed'),
          pos.lat,
          pos.lng
        );

        return {
          currentAlert: nextAlert,
          alertQueue: queue,
          nextCheckpoint: nearest,
          isTracking: true,
          position: pos,
        };
      });
    },
    [entries]
  );

  useEffect(() => {
    if (dismissTimer.current) clearTimeout(dismissTimer.current);
    const alert = state.currentAlert;
    if (!alert) return;

    const duration = AUTO_DISMISS_MS[alert.type];
    if (duration > 0) {
      dismissTimer.current = setTimeout(dismissCurrent, duration);
    }
    return () => {
      if (dismissTimer.current) clearTimeout(dismissTimer.current);
    };
  }, [state.currentAlert, dismissCurrent]);

  const resetPOIState = useCallback(() => {
    poiStatus.current.clear();
    setState({
      currentAlert: null,
      alertQueue: [],
      nextCheckpoint: null,
      isTracking: false,
      position: null,
    });
  }, []);

  return {
    ...state,
    onPositionUpdate,
    dismissCurrent,
    resetPOIState,
  };
}
