'use client';

import { motion } from 'motion/react';
import { MapPin, ChevronRight, ArrowLeft } from 'lucide-react';
import { getSegmentsForDay, type RouteSegment } from '@/lib/route-segments';

interface SegmentPickerProps {
  dayIndex: number;
  onSelect: (segmentId: string) => void;
  selectedId?: string | null;
  onBack?: () => void;
}

const dayAccentMap: Record<number, string> = {
  1: 'var(--accent-gold)',
  2: 'var(--accent-pacific)',
  3: 'var(--accent-sage)',
};

export function SegmentPicker({ dayIndex, onSelect, selectedId, onBack }: SegmentPickerProps) {
  const segments = getSegmentsForDay(dayIndex);
  const accent = dayAccentMap[dayIndex] || 'var(--accent-gold)';

  if (segments.length <= 1 && segments[0]?.id === 'day2-la') {
    onSelect('day2-la');
    return null;
  }

  if (selectedId && onBack) {
    const seg = segments.find((s) => s.id === selectedId);
    return (
      <button
        onClick={onBack}
        className="flex items-center gap-2 mb-3 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>{seg?.name || 'Change segment'}</span>
      </button>
    );
  }

  return (
    <div className="space-y-2 mb-3">
      <p className="text-xs text-[var(--text-muted)] uppercase tracking-wide mb-2">
        Which leg are you planning?
      </p>
      {segments.map((seg, i) => (
        <motion.button
          key={seg.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05 }}
          onClick={() => onSelect(seg.id)}
          className="w-full flex items-center gap-3 p-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--ring-subtle)] hover:border-[var(--accent-gold)]/30 transition-all duration-200 text-left group"
        >
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
            style={{ backgroundColor: `color-mix(in srgb, ${accent} 15%, transparent)` }}
          >
            <MapPin className="w-4 h-4" style={{ color: accent }} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-[var(--text-primary)] truncate">
              {seg.startLabel} → {seg.endLabel}
            </p>
            <p className="text-xs text-[var(--text-muted)]">
              {seg.distanceMi > 0 ? `${seg.distanceMi} mi` : ''} {seg.estimatedDrive}
            </p>
          </div>
          <ChevronRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--text-secondary)] transition-colors shrink-0" />
        </motion.button>
      ))}
    </div>
  );
}
