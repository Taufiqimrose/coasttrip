'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
import { X, MapPin, Camera, Utensils, Fuel, Loader2, Sparkles, Bookmark, Star, Clock } from 'lucide-react';
import { getCuratedStopsForDay } from '@/lib/curated-stops';
import { SegmentPicker } from '@/components/SegmentPicker';
import type { Stop } from '@/lib/types';

interface AddStopModalProps {
  dayId: string;
  dayIndex: number;
  onClose: () => void;
  onAdded: () => void;
  editStop?: Stop | null;
}

type StopKind = 'stop' | 'view' | 'food' | 'gas';

const kindConfig: Record<StopKind, { icon: React.ReactNode; label: string; activeClass: string }> = {
  stop: {
    icon: <MapPin className="w-4 h-4" />,
    label: 'Stop',
    activeClass: 'bg-[var(--accent-pacific)]/15 text-[var(--accent-pacific)] border-[var(--accent-pacific)]/30',
  },
  view: {
    icon: <Camera className="w-4 h-4" />,
    label: 'View',
    activeClass: 'bg-purple-500/15 text-purple-400 border-purple-500/30',
  },
  food: {
    icon: <Utensils className="w-4 h-4" />,
    label: 'Food',
    activeClass: 'bg-[var(--accent-gold)]/15 text-[var(--accent-gold)] border-[var(--accent-gold)]/30',
  },
  gas: {
    icon: <Fuel className="w-4 h-4" />,
    label: 'Gas',
    activeClass: 'bg-[var(--accent-sage)]/15 text-[var(--accent-sage)] border-[var(--accent-sage)]/30',
  },
};

interface EnrichedSuggestion {
  name: string;
  lat: number;
  lng: number;
  kind: string;
  reason: string;
  photo_url: string | null;
  rating: number | null;
  review_count: number | null;
  open_now: boolean | null;
  address: string;
  drone_allowed?: string;
  google_place_id: string;
}

export function AddStopModal({ dayId, dayIndex, onClose, onAdded, editStop }: AddStopModalProps) {
  const isEditing = !!editStop;
  const [kind, setKind] = useState<StopKind>((editStop?.kind as StopKind) || 'stop');
  const [tab, setTab] = useState<'suggest' | 'manual' | 'curated'>(isEditing ? 'manual' : 'suggest');
  const [name, setName] = useState(editStop?.name || '');
  const [lat, setLat] = useState(editStop ? String(editStop.lat) : '');
  const [lng, setLng] = useState(editStop ? String(editStop.lng) : '');
  const [time, setTime] = useState(() => {
    if (editStop?.scheduled_start) {
      const d = new Date(editStop.scheduled_start);
      return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    }
    return '12:00';
  });
  const [duration, setDuration] = useState(editStop ? String(editStop.duration_min) : '30');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [suggestions, setSuggestions] = useState<EnrichedSuggestion[]>([]);
  const [error, setError] = useState('');
  const [selectedSegment, setSelectedSegment] = useState<string | null>(dayIndex === 2 ? 'day2-la' : null);

  async function fetchSuggestions() {
    if (!selectedSegment) return;
    setLoading(true);
    setError('');
    setSuggestions([]);
    try {
      const res = await fetch('/api/agents/suggest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ segment_id: selectedSegment, kind }),
      });

      if (!res.ok) throw new Error('Suggest request failed');
      const data = await res.json();
      setSuggestions(data.suggestions || []);
    } catch {
      setError('Failed to get suggestions. Try curated picks or manual entry.');
    } finally {
      setLoading(false);
    }
  }

  async function addStop(stopName: string, stopLat: number, stopLng: number, metadata?: Record<string, unknown>) {
    if (saving) return;
    setSaving(true);
    setError('');
    const date = dayIndex === 1 ? '2026-06-29' : dayIndex === 2 ? '2026-06-30' : '2026-07-01';
    const scheduledStart = `${date}T${time}:00-07:00`;

    try {
      if (isEditing && editStop) {
        const res = await fetch(`/api/stops/${editStop.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: stopName,
            kind,
            lat: stopLat,
            lng: stopLng,
            scheduled_start: scheduledStart,
            duration_min: parseInt(duration) || 30,
            ...(metadata ? { metadata } : {}),
          }),
        });
        if (res.ok) {
          onAdded();
          onClose();
        } else {
          setError('Failed to save changes. Try again.');
        }
        return;
      }

      const res = await fetch('/api/stops', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          day_id: dayId,
          kind,
          name: stopName,
          lat: stopLat,
          lng: stopLng,
          scheduled_start: scheduledStart,
          duration_min: parseInt(duration) || 30,
          ...(metadata ? { metadata } : {}),
        }),
      });

      if (res.ok) {
        onAdded();
        onClose();
      } else {
        setError('Failed to add stop. Try again.');
      }
    } catch {
      setError('Network error. Try again.');
    } finally {
      setSaving(false);
    }
  }

  async function handleManualSubmit(e: React.FormEvent) {
    e.preventDefault();
    await addStop(name, parseFloat(lat), parseFloat(lng));
  }

  const inputClass = "w-full px-4 py-3 bg-[var(--bg-surface)] border border-[var(--ring-subtle)] rounded-xl text-[var(--text-primary)] text-sm placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-gold)] focus:ring-1 focus:ring-[var(--ring-focus)] transition-all duration-200";

  return (
    <>
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 40, scale: 0.97 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="fixed inset-x-0 bottom-0 sm:bottom-auto sm:top-1/2 sm:left-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 z-[61] w-full sm:max-w-lg"
      >
        <div className="bg-[var(--bg-deep)] border border-[var(--ring-subtle)] rounded-t-2xl sm:rounded-2xl max-h-[80vh] flex flex-col warm-glow">
          {/* Header */}
          <div className="flex items-center justify-between p-5 border-b border-[var(--ring-subtle)]">
            <h3 className="font-display text-xl text-[var(--text-primary)]">{isEditing ? 'Edit Stop' : 'Add Stop'}</h3>
            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-full bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Kind selector */}
          <div className="flex gap-2 p-4">
            {(Object.entries(kindConfig) as [StopKind, typeof kindConfig.stop][]).map(([k, cfg]) => (
              <button
                key={k}
                onClick={() => { setKind(k); setSuggestions([]); }}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm border transition-all duration-200 ${
                  kind === k
                    ? cfg.activeClass
                    : 'bg-transparent text-[var(--text-muted)] border-[var(--ring-subtle)] hover:border-[var(--text-muted)]/30'
                }`}
              >
                {cfg.icon}
                {cfg.label}
              </button>
            ))}
          </div>

          {/* Tab toggle */}
          {!isEditing && (
            <div className="flex gap-1 mx-4 p-1 bg-[var(--bg-surface)] rounded-xl">
              <button
                onClick={() => setTab('suggest')}
                className={`flex-1 py-2 text-sm rounded-lg transition-all duration-200 font-medium ${
                  tab === 'suggest'
                    ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-muted)]'
                }`}
              >
                <span className="flex items-center justify-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  AI Suggest
                </span>
              </button>
              <button
                onClick={() => setTab('curated')}
                className={`flex-1 py-2 text-sm rounded-lg transition-all duration-200 font-medium ${
                  tab === 'curated'
                    ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-muted)]'
                }`}
              >
                <span className="flex items-center justify-center gap-1.5">
                  <Bookmark className="w-3.5 h-3.5" />
                  Curated
                </span>
              </button>
              <button
                onClick={() => setTab('manual')}
                className={`flex-1 py-2 text-sm rounded-lg transition-all duration-200 font-medium ${
                  tab === 'manual'
                    ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-muted)]'
                }`}
              >
                Manual
              </button>
            </div>
          )}

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-4">
            {tab === 'curated' ? (() => {
              const filtered = getCuratedStopsForDay(dayIndex).filter((cs) => kind === 'stop' || cs.kind === kind);
              return (
              <div className="space-y-3">
                {filtered.map((cs, i) => (
                    <motion.div
                      key={`curated-${i}`}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.04 }}
                      className="p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--ring-subtle)] hover:border-[var(--accent-gold)]/20 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-[var(--text-primary)] text-sm">{cs.name}</p>
                          <p className="text-xs text-[var(--text-muted)] mt-1 line-clamp-2">{cs.note}</p>
                          <div className="flex items-center gap-2 mt-2">
                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                              cs.kind === 'view' ? 'bg-purple-500/15 text-purple-400' :
                              cs.kind === 'food' ? 'bg-[var(--accent-gold)]/15 text-[var(--accent-gold)]' :
                              cs.kind === 'gas' ? 'bg-[var(--accent-sage)]/15 text-[var(--accent-sage)]' :
                              'bg-[var(--accent-pacific)]/15 text-[var(--accent-pacific)]'
                            }`}>
                              {cs.kind}
                            </span>
                            {cs.drone_allowed && (
                              <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                                cs.drone_allowed === 'yes' ? 'bg-[var(--accent-sage)]/15 text-[var(--accent-sage)]' :
                                cs.drone_allowed === 'restricted' ? 'bg-[var(--accent-poppy)]/15 text-[var(--accent-poppy)]' :
                                'bg-[var(--bg-elevated)] text-[var(--text-muted)]'
                              }`}>
                                Drone: {cs.drone_allowed}
                              </span>
                            )}
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            setKind(cs.kind);
                            addStop(cs.name, cs.lat, cs.lng, cs.drone_allowed ? { drone_allowed: cs.drone_allowed } : undefined);
                          }}
                          className="shrink-0 px-3.5 py-1.5 bg-[var(--accent-gold)] text-[var(--bg-deep)] text-xs font-semibold rounded-lg hover:bg-[var(--accent-gold)]/90 transition-all active:scale-95"
                        >
                          Add
                        </button>
                      </div>
                    </motion.div>
                  ))}
                {filtered.length === 0 && (
                  <p className="text-center text-[var(--text-muted)] text-sm py-8">
                    No curated {kind} stops for this day.
                  </p>
                )}
              </div>
              );
            })() : tab === 'suggest' ? (
              <div className="space-y-3">
                {!selectedSegment ? (
                  <SegmentPicker dayIndex={dayIndex} onSelect={(id) => { setSelectedSegment(id); setSuggestions([]); }} />
                ) : (
                  <>
                    <SegmentPicker
                      dayIndex={dayIndex}
                      onSelect={(id) => { setSelectedSegment(id); setSuggestions([]); }}
                      selectedId={selectedSegment}
                      onBack={() => { setSelectedSegment(null); setSuggestions([]); }}
                    />

                    {suggestions.length === 0 && !loading && !error && (
                      <button
                        onClick={fetchSuggestions}
                        className="w-full py-3.5 bg-[var(--accent-poppy)] hover:bg-[var(--accent-poppy)]/90 text-white font-medium rounded-xl transition-all duration-200 active:scale-[0.98] flex items-center justify-center gap-2"
                      >
                        <Sparkles className="w-4 h-4" />
                        Get AI Suggestions
                      </button>
                    )}

                    {loading && (
                      <div className="flex flex-col items-center justify-center py-10 text-[var(--text-muted)]">
                        <Loader2 className="w-6 h-6 animate-spin mb-3" />
                        <p className="text-sm">Finding the best spots...</p>
                      </div>
                    )}

                    {error && <p className="text-[var(--accent-poppy)] text-sm text-center">{error}</p>}

                    {suggestions.map((spot, i) => (
                      <motion.div
                        key={spot.google_place_id || i}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.06 }}
                        className="rounded-xl bg-[var(--bg-surface)] border border-[var(--ring-subtle)] hover:border-[var(--accent-gold)]/20 transition-colors overflow-hidden"
                      >
                        {spot.photo_url && (
                          <div className="w-full h-36 bg-[var(--bg-elevated)]">
                            <img src={spot.photo_url} alt={spot.name} className="w-full h-full object-cover" loading="lazy" />
                          </div>
                        )}
                        <div className="p-4">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-[var(--text-primary)] text-sm">{spot.name}</p>
                              {spot.address && <p className="text-[10px] text-[var(--text-muted)] mt-0.5 truncate">{spot.address}</p>}
                              <p className="text-xs text-[var(--text-muted)] mt-1 line-clamp-2">{spot.reason}</p>
                              <div className="flex flex-wrap items-center gap-2 mt-2">
                                {spot.rating != null && (
                                  <span className="flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-[var(--accent-gold)]/10 text-[var(--accent-gold)] font-medium">
                                    <Star className="w-3 h-3 fill-current" />
                                    {spot.rating.toFixed(1)}
                                    {spot.review_count != null && <span className="text-[var(--text-muted)] font-normal">({spot.review_count})</span>}
                                  </span>
                                )}
                                {spot.open_now != null && (
                                  <span className={`flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-medium ${
                                    spot.open_now ? 'bg-[var(--accent-sage)]/15 text-[var(--accent-sage)]' : 'bg-[var(--accent-poppy)]/15 text-[var(--accent-poppy)]'
                                  }`}>
                                    <Clock className="w-3 h-3" />
                                    {spot.open_now ? 'Open' : 'Closed'}
                                  </span>
                                )}
                                {spot.drone_allowed && (
                                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                                    spot.drone_allowed === 'yes' ? 'bg-[var(--accent-sage)]/15 text-[var(--accent-sage)]' :
                                    spot.drone_allowed === 'restricted' ? 'bg-[var(--accent-poppy)]/15 text-[var(--accent-poppy)]' :
                                    'bg-[var(--bg-elevated)] text-[var(--text-muted)]'
                                  }`}>
                                    Drone: {spot.drone_allowed}
                                  </span>
                                )}
                              </div>
                            </div>
                            <button
                              onClick={() => addStop(spot.name, spot.lat, spot.lng, {
                                ...(spot.drone_allowed ? { drone_allowed: spot.drone_allowed } : {}),
                                ...(spot.google_place_id ? { google_place_id: spot.google_place_id } : {}),
                                ...(spot.rating != null ? { rating: spot.rating } : {}),
                                ...(spot.photo_url ? { photo_url: spot.photo_url } : {}),
                              })}
                              className="shrink-0 px-3.5 py-1.5 bg-[var(--accent-gold)] text-[var(--bg-deep)] text-xs font-semibold rounded-lg hover:bg-[var(--accent-gold)]/90 transition-all active:scale-95 mt-1"
                            >
                              Add
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </>
                )}
              </div>
            ) : (
              <form onSubmit={handleManualSubmit} className="space-y-3">
                <div>
                  <label className="block text-xs text-[var(--text-secondary)] mb-1.5 tracking-wide uppercase">Name</label>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Stop name"
                    className={inputClass}
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs text-[var(--text-secondary)] mb-1.5 tracking-wide uppercase">Latitude</label>
                    <input
                      value={lat}
                      onChange={(e) => setLat(e.target.value)}
                      placeholder="36.9741"
                      type="number"
                      step="any"
                      className={inputClass}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[var(--text-secondary)] mb-1.5 tracking-wide uppercase">Longitude</label>
                    <input
                      value={lng}
                      onChange={(e) => setLng(e.target.value)}
                      placeholder="-122.0308"
                      type="number"
                      step="any"
                      className={inputClass}
                      required
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs text-[var(--text-secondary)] mb-1.5 tracking-wide uppercase">Time</label>
                    <input
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      type="time"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[var(--text-secondary)] mb-1.5 tracking-wide uppercase">Duration</label>
                    <input
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                      type="number"
                      placeholder="30"
                      className={inputClass}
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full py-3 bg-[var(--accent-poppy)] hover:bg-[var(--accent-poppy)]/90 text-white font-medium rounded-xl transition-all duration-200 active:scale-[0.98] mt-1"
                >
                  {isEditing ? 'Save Changes' : 'Add Stop'}
                </button>
              </form>
            )}
          </div>
        </div>
      </motion.div>
    </>
  );
}
