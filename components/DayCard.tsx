'use client';

import Link from 'next/link';
import { motion } from 'motion/react';
import { MapPin, Clock, AlertTriangle, CheckCircle, ChevronRight } from 'lucide-react';

interface DayCardProps {
  dayIndex: number;
  date: string;
  label: string;
  routeSummary: string | null;
  startLat: number;
  startLng: number;
  endLat: number;
  endLng: number;
  targetArrival: string | null;
  incidentCount?: number;
}

const dayThemes = [
  {
    gradient: 'from-[var(--accent-gold)]/10 via-[var(--accent-amber)]/5 to-transparent',
    accentLine: 'bg-[var(--accent-gold)]',
    dayNumColor: 'text-[var(--accent-gold)]/[0.07]',
    tagline: 'PCH',
  },
  {
    gradient: 'from-[var(--accent-pacific)]/10 via-[var(--accent-pacific)]/5 to-transparent',
    accentLine: 'bg-[var(--accent-pacific)]',
    dayNumColor: 'text-[var(--accent-pacific)]/[0.07]',
    tagline: 'LA',
  },
  {
    gradient: 'from-[var(--accent-sage)]/10 via-[var(--accent-sage)]/5 to-transparent',
    accentLine: 'bg-[var(--accent-sage)]',
    dayNumColor: 'text-[var(--accent-sage)]/[0.07]',
    tagline: 'I-5',
  },
];

export function DayCard({
  dayIndex,
  date,
  label,
  routeSummary,
  targetArrival,
  incidentCount = 0,
}: DayCardProps) {
  const theme = dayThemes[(dayIndex - 1) % 3];

  return (
    <Link href={`/day/${dayIndex}`}>
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: dayIndex * 0.12, ease: [0.16, 1, 0.3, 1], duration: 0.7 }}
        whileHover={{ y: -2 }}
        className="group relative overflow-hidden rounded-2xl bg-[var(--bg-card)] warm-glow hover:warm-glow-hover cursor-pointer transition-shadow duration-300"
      >
        {/* Accent line at top */}
        <div className={`h-[2px] ${theme.accentLine} opacity-40`} />

        {/* Background gradient */}
        <div className={`absolute inset-0 bg-gradient-to-br ${theme.gradient}`} />

        {/* Large decorative day number */}
        <div className={`absolute -right-4 -top-6 font-display text-[140px] leading-none ${theme.dayNumColor} select-none pointer-events-none`}>
          {dayIndex}
        </div>

        <div className="relative z-10 p-6">
          {/* Top row: tag + status */}
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2.5">
              <span className="text-[10px] font-medium text-[var(--text-muted)] uppercase tracking-[0.2em]">
                Day {dayIndex}
              </span>
              <span className="text-[var(--text-muted)] opacity-30">·</span>
              <span className="text-[10px] font-medium text-[var(--text-muted)] uppercase tracking-[0.2em]">
                {theme.tagline}
              </span>
            </div>
            {incidentCount > 0 ? (
              <span className="flex items-center gap-1.5 text-xs bg-[var(--accent-poppy)]/15 text-[var(--accent-poppy)] px-2.5 py-1 rounded-full font-medium">
                <AlertTriangle className="w-3 h-3" />
                {incidentCount} closure{incidentCount > 1 ? 's' : ''}
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-xs bg-[var(--accent-sage)]/15 text-[var(--accent-sage)] px-2.5 py-1 rounded-full font-medium">
                <CheckCircle className="w-3 h-3" />
                Clear
              </span>
            )}
          </div>

          {/* Title */}
          <h2 className="font-display text-2xl text-[var(--text-primary)] mb-1 tracking-[-0.01em]">
            {label}
          </h2>
          <p className="text-sm text-[var(--text-secondary)] mb-5">{date}</p>

          {/* Bottom row: meta + arrow */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4 text-sm text-[var(--text-muted)]">
              {routeSummary && (
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" />
                  {routeSummary}
                </span>
              )}
              {targetArrival && (
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  Arrive by {targetArrival}
                </span>
              )}
            </div>
            <div className="w-8 h-8 flex items-center justify-center rounded-full bg-[var(--bg-elevated)] text-[var(--text-muted)] group-hover:text-[var(--text-primary)] group-hover:bg-[var(--accent-gold)]/20 transition-all duration-300">
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>
        </div>
      </motion.div>
    </Link>
  );
}
