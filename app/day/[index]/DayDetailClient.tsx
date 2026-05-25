'use client';

import { useMemo, useState, useCallback, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { ArrowLeft, List } from 'lucide-react';
import { getRouteForDay } from '@/lib/routes';
import { getCheckpointsForDay } from '@/lib/checkpoints';
import { useCopilot } from '@/lib/copilot';
import { loadCopilotScript, transformDroneStops } from '@/lib/copilot-data';
import { fetchETAs } from '@/lib/eta';
import type { CopilotEntry } from '@/lib/copilot';
import type { Stop, MarkerData } from '@/lib/types';
import { TimelineSheet } from '@/components/TimelineSheet';
import { AddStopModal } from '@/components/AddStopModal';
import { StopDetailCard } from '@/components/StopDetailCard';
import { CopilotPanel } from '@/components/CopilotPanel';
import { CopilotToggle } from '@/components/CopilotToggle';
import { motion, AnimatePresence } from 'motion/react';

const MapShell = dynamic(() => import('@/components/MapShell'), { ssr: false });

interface DayDetailClientProps {
  dayIndex: number;
  day: Record<string, unknown>;
  stops: Record<string, unknown>[];
  userId: string;
}

function toStop(s: Record<string, unknown>): Stop {
  return {
    id: s.id as string,
    kind: s.kind as string,
    name: s.name as string,
    lat: s.lat as number,
    lng: s.lng as number,
    scheduled_start: s.scheduled_start as string,
    duration_min: s.duration_min as number,
    metadata: (s.metadata as Record<string, unknown>) || {},
    created_by: (s.created_by as string) || null,
  };
}

export default function DayDetailClient({ dayIndex, day, stops: initialStops }: DayDetailClientProps) {
  const [stops, setStops] = useState(initialStops);
  const [showTimeline, setShowTimeline] = useState(false);
  const [showAddStop, setShowAddStop] = useState(false);
  const [selectedStop, setSelectedStop] = useState<Stop | null>(null);
  const [editStop, setEditStop] = useState<Stop | null>(null);
  const [etaMap, setEtaMap] = useState<Map<string, string>>(new Map());
  const etaFetchedPos = useRef<string>('');

  const [copilotActive, setCopilotActive] = useState(false);
  const [copilotEntries, setCopilotEntries] = useState<CopilotEntry[]>([]);
  const [copilotReady, setCopilotReady] = useState(false);
  const [staleData, setStaleData] = useState(false);

  const routeGeoJson = useMemo(() => getRouteForDay(dayIndex), [dayIndex]);
  const checkpoints = useMemo(() => getCheckpointsForDay(dayIndex), [dayIndex]);

  const hasCopilot = dayIndex !== 2;

  useEffect(() => {
    if (!hasCopilot) return;
    let cancelled = false;
    loadCopilotScript(dayIndex).then(({ entries, stale }) => {
      if (cancelled) return;
      setCopilotEntries(entries);
      setStaleData(stale);
      setCopilotReady(true);
    });
    return () => { cancelled = true; };
  }, [dayIndex, hasCopilot]);

  const copilot = useCopilot(copilotEntries);

  useEffect(() => {
    if (!copilotActive) return;
    const interval = setInterval(async () => {
      try {
        const res = await fetch('/api/incidents');
        if (!res.ok) return;
        const incidents = await res.json();
        const { transformIncidents } = await import('@/lib/copilot-data');
        const newEntries = transformIncidents(incidents);
        setCopilotEntries((prev) => {
          const nonIncident = prev.filter((e) => !e.id.startsWith('incident-'));
          return [...nonIncident, ...newEntries];
        });
      } catch { /* offline, skip refresh */ }
    }, 10 * 60 * 1000);
    return () => clearInterval(interval);
  }, [copilotActive]);

  const markers = useMemo(() => {
    const cp: MarkerData[] = checkpoints.map((c) => ({
      lat: c.lat,
      lng: c.lng,
      label: c.name,
      kind: 'checkpoint',
    }));
    const st: MarkerData[] = stops.map((s) => ({
      id: s.id as string,
      lat: s.lat as number,
      lng: s.lng as number,
      label: s.name as string,
      kind: s.kind as string,
    }));
    return [...cp, ...st];
  }, [checkpoints, stops]);

  const center: [number, number] = dayIndex === 2
    ? [-118.24, 34.05]
    : [-120.5, 36.0];

  const zoom = dayIndex === 2 ? 11 : 6;

  const handleDeleteStop = useCallback(async (id: string) => {
    const res = await fetch(`/api/stops/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setStops((prev) => prev.filter((s) => (s.id as string) !== id));
    }
  }, []);

  const handleStopAdded = useCallback(async () => {
    const res = await fetch(`/api/stops?day_id=${day.id as string}`);
    if (res.ok) {
      const data = await res.json();
      setStops(data);
      etaFetchedPos.current = '';
    }
  }, [day.id]);

  const handleMarkerClick = useCallback((m: MarkerData) => {
    if (!m.id) return;
    const stop = stops.find((s) => (s.id as string) === m.id);
    if (stop) setSelectedStop(toStop(stop));
  }, [stops]);

  const handleEditFromCard = useCallback(() => {
    if (!selectedStop) return;
    setEditStop(selectedStop);
    setSelectedStop(null);
    setShowAddStop(true);
  }, [selectedStop]);

  const handleCloseAddModal = useCallback(() => {
    setShowAddStop(false);
    setEditStop(null);
  }, []);

  // Sync drone-approved stops to copilot geofence entries
  useEffect(() => {
    if (!hasCopilot) return;
    const droneEntries = transformDroneStops(
      stops.map(toStop),
      dayIndex
    );
    setCopilotEntries((prev) => {
      const nonDrone = prev.filter((e) => !e.id.startsWith('drone-'));
      return [...nonDrone, ...droneEntries];
    });
  }, [stops, dayIndex, hasCopilot]);

  // Fetch ETAs when copilot position is available
  useEffect(() => {
    if (!copilot.position || stops.length === 0) return;
    const posKey = `${Math.round(copilot.position.lat * 100)},${Math.round(copilot.position.lng * 100)}`;
    if (posKey === etaFetchedPos.current) return;
    etaFetchedPos.current = posKey;

    const destinations = stops.map((s) => ({
      id: s.id as string,
      lat: s.lat as number,
      lng: s.lng as number,
    }));
    fetchETAs(copilot.position, destinations).then(setEtaMap);
  }, [copilot.position, stops]);

  const dayAccentColors: Record<number, string> = {
    1: 'var(--accent-gold)',
    2: 'var(--accent-pacific)',
    3: 'var(--accent-sage)',
  };
  const accent = dayAccentColors[dayIndex] || 'var(--accent-gold)';

  const handleToggleCopilot = useCallback(() => {
    setCopilotActive((prev) => {
      if (prev) copilot.resetPOIState();
      return !prev;
    });
  }, [copilot]);

  return (
    <div className="h-screen w-screen relative bg-[var(--bg-deep)]">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="absolute top-0 left-0 right-0 z-10 p-4 bg-gradient-to-b from-[var(--bg-deep)] via-[var(--bg-deep)]/80 to-transparent"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="flex items-center justify-center w-10 h-10 rounded-full bg-[var(--bg-surface)]/80 backdrop-blur-md border border-[var(--ring-subtle)] hover:border-[var(--accent-gold)]/30 transition-colors duration-200"
            >
              <ArrowLeft className="w-4 h-4 text-[var(--text-secondary)]" />
            </Link>
            <div>
              <h1 className="font-display text-lg text-[var(--text-primary)]">
                Day {dayIndex}{' '}
                <span className="text-[var(--text-muted)] font-body text-sm font-normal">
                  . {day.label as string}
                </span>
              </h1>
              <p className="text-xs text-[var(--text-muted)]">
                {new Date(day.date as string).toLocaleDateString('en-US', {
                  weekday: 'long',
                  month: 'long',
                  day: 'numeric',
                })}
                {day.route_summary ? ` . ${String(day.route_summary)}` : null}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {hasCopilot && (
              <CopilotToggle
                active={copilotActive}
                onToggle={handleToggleCopilot}
                isReady={copilotReady}
              />
            )}

            <button
              onClick={() => setShowTimeline(true)}
              className="flex items-center gap-2 px-3 py-2 rounded-full bg-[var(--bg-surface)]/80 backdrop-blur-md border border-[var(--ring-subtle)] hover:border-[var(--accent-gold)]/30 transition-colors duration-200 text-sm text-[var(--text-secondary)]"
            >
              <List className="w-4 h-4" />
              {stops.length > 0 && (
                <span
                  className="w-5 h-5 flex items-center justify-center rounded-full text-[10px] font-bold text-white"
                  style={{ backgroundColor: accent }}
                >
                  {stops.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </motion.div>

      {/* Map */}
      <MapShell
        routeGeoJson={routeGeoJson ?? undefined}
        markers={markers}
        center={center}
        zoom={zoom}
        accentColor={accent}
        copilotActive={copilotActive}
        onPositionUpdate={copilotActive ? copilot.onPositionUpdate : undefined}
        onMarkerClick={handleMarkerClick}
      />

      {/* Copilot Panel */}
      {copilotActive && (
        <CopilotPanel
          currentAlert={copilot.currentAlert}
          nextCheckpoint={copilot.nextCheckpoint}
          onDismiss={copilot.dismissCurrent}
          staleData={staleData}
        />
      )}

      {/* Stop Detail Card */}
      <AnimatePresence>
        {selectedStop && (
          <StopDetailCard
            stop={selectedStop}
            etaLabel={etaMap.get(selectedStop.id)}
            onEdit={handleEditFromCard}
            onDelete={() => {
              handleDeleteStop(selectedStop.id);
              setSelectedStop(null);
            }}
            onClose={() => setSelectedStop(null)}
          />
        )}
      </AnimatePresence>

      {/* Timeline Sheet */}
      <AnimatePresence>
        {showTimeline && (
          <TimelineSheet
            stops={stops.map(toStop)}
            dayIndex={dayIndex}
            onDelete={handleDeleteStop}
            onAdd={() => setShowAddStop(true)}
            onClose={() => setShowTimeline(false)}
          />
        )}
      </AnimatePresence>

      {/* Add Stop Modal */}
      <AnimatePresence>
        {showAddStop && (
          <AddStopModal
            dayId={day.id as string}
            dayIndex={dayIndex}
            onClose={handleCloseAddModal}
            onAdded={handleStopAdded}
            editStop={editStop}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
