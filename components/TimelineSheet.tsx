'use client';

import { motion } from 'motion/react';
import { Clock, MapPin, Utensils, Fuel, Camera, Flag, Trash2, AlertTriangle, Plus, X } from 'lucide-react';
import type { Stop } from '@/lib/types';

interface TimelineSheetProps {
  stops: Stop[];
  dayIndex: number;
  onDelete?: (id: string) => void;
  onAdd?: () => void;
  onClose: () => void;
}

const kindIcons: Record<string, React.ReactNode> = {
  stop: <MapPin className="w-4 h-4" />,
  view: <Camera className="w-4 h-4" />,
  food: <Utensils className="w-4 h-4" />,
  gas: <Fuel className="w-4 h-4" />,
  checkpoint: <Flag className="w-4 h-4" />,
};

const kindColors: Record<string, { bg: string; text: string; dot: string }> = {
  stop: { bg: 'bg-[var(--accent-pacific)]/10', text: 'text-[var(--accent-pacific)]', dot: 'bg-[var(--accent-pacific)]' },
  view: { bg: 'bg-purple-500/10', text: 'text-purple-400', dot: 'bg-purple-400' },
  food: { bg: 'bg-[var(--accent-gold)]/10', text: 'text-[var(--accent-gold)]', dot: 'bg-[var(--accent-gold)]' },
  gas: { bg: 'bg-[var(--accent-sage)]/10', text: 'text-[var(--accent-sage)]', dot: 'bg-[var(--accent-sage)]' },
  checkpoint: { bg: 'bg-[var(--text-muted)]/10', text: 'text-[var(--text-muted)]', dot: 'bg-[var(--text-muted)]' },
};

function formatTime(isoString: string): string {
  const d = new Date(isoString);
  return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
}

function hasConflict(stops: Stop[], index: number): boolean {
  if (index === 0) return false;
  const prev = stops[index - 1];
  const curr = stops[index];
  const prevEnd = new Date(prev.scheduled_start);
  prevEnd.setMinutes(prevEnd.getMinutes() + prev.duration_min);
  return prevEnd > new Date(curr.scheduled_start);
}

const dayAccentMap: Record<number, string> = {
  1: 'var(--accent-gold)',
  2: 'var(--accent-pacific)',
  3: 'var(--accent-sage)',
};

export function TimelineSheet({ stops, dayIndex, onDelete, onAdd, onClose }: TimelineSheetProps) {
  const sorted = [...stops].sort(
    (a, b) => new Date(a.scheduled_start).getTime() - new Date(b.scheduled_start).getTime()
  );

  const accent = dayAccentMap[dayIndex] || 'var(--accent-gold)';

  return (
    <>
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
        onClick={onClose}
      />

      {/* Sheet */}
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
        className="fixed bottom-0 left-0 right-0 z-50 flex flex-col rounded-t-2xl bg-[var(--bg-deep)] border-t border-[var(--ring-subtle)] max-h-[80vh]"
      >
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="h-1 w-10 rounded-full bg-[var(--text-muted)]/30" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 pb-4 pt-1">
          <div>
            <h2 className="font-display text-xl text-[var(--text-primary)]">Timeline</h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              {sorted.length} stop{sorted.length !== 1 ? 's' : ''} planned
            </p>
          </div>
          <div className="flex items-center gap-2">
            {onAdd && (
              <button
                onClick={onAdd}
                className="flex items-center gap-1.5 px-3 py-2 text-white text-sm font-medium rounded-xl transition-all duration-200 active:scale-95"
                style={{ backgroundColor: accent }}
              >
                <Plus className="w-3.5 h-3.5" />
                Add
              </button>
            )}
            <button
              onClick={onClose}
              className="w-9 h-9 flex items-center justify-center rounded-full bg-[var(--bg-surface)] border border-[var(--ring-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="overflow-y-auto px-5 pb-10 flex-1">
          {sorted.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-[var(--bg-surface)] flex items-center justify-center">
                <MapPin className="w-5 h-5 text-[var(--text-muted)]" />
              </div>
              <p className="text-[var(--text-muted)] text-sm">
                No stops yet. Tap + Add to plan your day.
              </p>
            </div>
          ) : (
            <div className="relative">
              {/* Vertical connector line */}
              <div
                className="absolute left-[18px] top-6 bottom-6 w-[1.5px] opacity-20"
                style={{ backgroundColor: accent }}
              />

              <div className="space-y-1">
                {sorted.map((stop, i) => {
                  const conflict = hasConflict(sorted, i);
                  const colors = kindColors[stop.kind] || kindColors.checkpoint;

                  return (
                    <motion.div
                      key={stop.id}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.04, ease: [0.16, 1, 0.3, 1] }}
                      className={`flex items-start gap-3 p-3 rounded-xl group transition-colors duration-150 hover:bg-[var(--bg-surface)]/50 ${
                        conflict ? 'ring-1 ring-[var(--accent-poppy)]/30' : ''
                      }`}
                    >
                      {/* Timeline dot */}
                      <div className="flex flex-col items-center mt-1 w-[10px] shrink-0">
                        <div className={`w-2.5 h-2.5 rounded-full ${colors.dot} ring-2 ring-[var(--bg-deep)]`} />
                      </div>

                      {/* Icon */}
                      <div className={`mt-0.5 p-1.5 rounded-lg ${colors.bg} ${colors.text} shrink-0`}>
                        {kindIcons[stop.kind] || <MapPin className="w-4 h-4" />}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-[var(--text-primary)] text-sm truncate">
                            {stop.name}
                          </span>
                          {conflict && (
                            <AlertTriangle className="w-3.5 h-3.5 text-[var(--accent-poppy)] shrink-0" />
                          )}
                        </div>
                        <div className="flex items-center gap-2.5 mt-1">
                          <span className="text-xs text-[var(--text-muted)] flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {formatTime(stop.scheduled_start)}
                          </span>
                          <span className="text-[10px] text-[var(--text-muted)] opacity-60">
                            {stop.duration_min} min
                          </span>
                        </div>
                      </div>

                      {/* Delete */}
                      {onDelete && (
                        <button
                          onClick={() => onDelete(stop.id)}
                          className="opacity-0 group-hover:opacity-100 p-1.5 text-[var(--text-muted)] hover:text-[var(--accent-poppy)] transition-all rounded-lg hover:bg-[var(--accent-poppy)]/10"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </>
  );
}
