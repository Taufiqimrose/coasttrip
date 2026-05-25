'use client';

import { motion } from 'motion/react';
import { X, MapPin, Camera, Utensils, Fuel, Flag, Pencil, Trash2, Clock, Navigation } from 'lucide-react';
import type { Stop } from '@/lib/types';

interface StopDetailCardProps {
  stop: Stop;
  etaLabel?: string;
  isCheckpoint?: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onClose: () => void;
}

const kindIcons: Record<string, React.ReactNode> = {
  stop: <MapPin className="w-4 h-4" />,
  view: <Camera className="w-4 h-4" />,
  food: <Utensils className="w-4 h-4" />,
  gas: <Fuel className="w-4 h-4" />,
  checkpoint: <Flag className="w-4 h-4" />,
};

const kindColors: Record<string, { bg: string; text: string; label: string }> = {
  stop: { bg: 'bg-[var(--accent-pacific)]/15', text: 'text-[var(--accent-pacific)]', label: 'Stop' },
  view: { bg: 'bg-purple-500/15', text: 'text-purple-400', label: 'Viewpoint' },
  food: { bg: 'bg-[var(--accent-gold)]/15', text: 'text-[var(--accent-gold)]', label: 'Food' },
  gas: { bg: 'bg-[var(--accent-sage)]/15', text: 'text-[var(--accent-sage)]', label: 'Gas' },
  checkpoint: { bg: 'bg-[var(--text-muted)]/15', text: 'text-[var(--text-muted)]', label: 'Checkpoint' },
};

function formatTime(isoString: string): string {
  const d = new Date(isoString);
  return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
}

export function StopDetailCard({ stop, etaLabel, isCheckpoint, onEdit, onDelete, onClose }: StopDetailCardProps) {
  const colors = kindColors[stop.kind] || kindColors.stop;
  const droneStatus = stop.metadata?.drone_allowed as string | undefined;

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[35] bg-black/20"
        onClick={onClose}
      />

      <motion.div
        initial={{ opacity: 0, y: 80 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 80 }}
        transition={{ type: 'spring', damping: 28, stiffness: 300 }}
        className="fixed bottom-4 left-4 right-4 z-[36] sm:left-auto sm:right-4 sm:w-96"
      >
        <div className="bg-[var(--bg-deep)] border border-[var(--ring-subtle)] rounded-2xl p-4 warm-glow">
          {/* Header row */}
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className={`p-2 rounded-xl ${colors.bg} ${colors.text} shrink-0`}>
                {kindIcons[stop.kind] || <MapPin className="w-4 h-4" />}
              </div>
              <div className="min-w-0">
                <h3 className="font-display text-base text-[var(--text-primary)] truncate">
                  {stop.name}
                </h3>
                <span className={`text-[10px] font-medium uppercase tracking-wide ${colors.text}`}>
                  {colors.label}
                </span>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-7 h-7 flex items-center justify-center rounded-full bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Info chips */}
          <div className="flex flex-wrap items-center gap-2 mb-3">
            {etaLabel && (
              <span className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-[var(--accent-gold)]/10 text-[var(--accent-gold)] font-medium">
                <Navigation className="w-3 h-3" />
                {etaLabel}
              </span>
            )}
            {stop.scheduled_start && (
              <span className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-[var(--bg-surface)] text-[var(--text-secondary)]">
                <Clock className="w-3 h-3" />
                {formatTime(stop.scheduled_start)}
              </span>
            )}
            {stop.duration_min > 0 && (
              <span className="text-xs px-2.5 py-1 rounded-full bg-[var(--bg-surface)] text-[var(--text-muted)]">
                {stop.duration_min} min
              </span>
            )}
            {droneStatus && (
              <span className={`text-[10px] px-2.5 py-1 rounded-full font-medium ${
                droneStatus === 'yes' ? 'bg-[var(--accent-sage)]/15 text-[var(--accent-sage)]' :
                droneStatus === 'restricted' ? 'bg-[var(--accent-poppy)]/15 text-[var(--accent-poppy)]' :
                'bg-[var(--bg-surface)] text-[var(--text-muted)]'
              }`}>
                Drone: {droneStatus}
              </span>
            )}
          </div>

          {/* Actions */}
          {!isCheckpoint && (
            <div className="flex gap-2 pt-2 border-t border-[var(--ring-subtle)]">
              <button
                onClick={onEdit}
                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 text-sm font-medium rounded-xl bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] border border-[var(--ring-subtle)] transition-all duration-200 active:scale-[0.98]"
              >
                <Pencil className="w-3.5 h-3.5" />
                Edit
              </button>
              <button
                onClick={onDelete}
                className="flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-medium rounded-xl text-[var(--accent-poppy)] hover:bg-[var(--accent-poppy)]/10 border border-[var(--ring-subtle)] transition-all duration-200 active:scale-[0.98]"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </>
  );
}
