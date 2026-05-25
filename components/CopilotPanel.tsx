'use client';

import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, Fuel, Utensils, MapPin, Camera, Navigation, X, ExternalLink } from 'lucide-react';
import type { CopilotAlert } from '@/lib/copilot';

interface CopilotPanelProps {
  currentAlert: CopilotAlert | null;
  nextCheckpoint: { name: string; distanceMi: number } | null;
  onDismiss: () => void;
  staleData?: boolean;
}

const alertConfig: Record<string, {
  icon: React.ReactNode;
  bg: string;
  border: string;
  label: string;
}> = {
  incident: {
    icon: <AlertTriangle className="w-5 h-5" />,
    bg: 'bg-red-500/10',
    border: 'border-red-500/30',
    label: 'Closure',
  },
  gas_warning: {
    icon: <Fuel className="w-5 h-5" />,
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/30',
    label: 'Gas',
  },
  food: {
    icon: <Utensils className="w-5 h-5" />,
    bg: 'bg-[var(--accent-gold)]/10',
    border: 'border-[var(--accent-gold)]/30',
    label: 'Food',
  },
  narration: {
    icon: <MapPin className="w-5 h-5" />,
    bg: 'bg-[var(--accent-gold)]/10',
    border: 'border-[var(--accent-gold)]/30',
    label: 'Ahead',
  },
  view_point: {
    icon: <Camera className="w-5 h-5" />,
    bg: 'bg-purple-500/10',
    border: 'border-purple-500/30',
    label: 'View',
  },
};

function buildGoogleMapsLink(alert: CopilotAlert): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${alert.lat},${alert.lng}&travelmode=driving`;
}

export function CopilotPanel({ currentAlert, nextCheckpoint, onDismiss, staleData }: CopilotPanelProps) {
  return (
    <div className="absolute bottom-4 left-4 right-4 z-20 flex flex-col gap-2">
      {/* Stale data indicator */}
      {staleData && (
        <div className="bg-[var(--accent-poppy)]/10 border border-[var(--accent-poppy)]/20 rounded-xl px-3 py-2 text-xs text-[var(--accent-poppy)] text-center">
          Copilot data may be outdated. Connect to WiFi to refresh.
        </div>
      )}

      {/* Current alert */}
      <AnimatePresence mode="wait">
        {currentAlert && (
          <motion.div
            key={currentAlert.id}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className={`${alertConfig[currentAlert.type]?.bg || 'bg-[var(--bg-surface)]'} ${alertConfig[currentAlert.type]?.border || 'border-[var(--ring-subtle)]'} border backdrop-blur-xl rounded-2xl p-4 shadow-lg`}
          >
            <div className="flex items-start gap-3">
              <div className="mt-0.5 text-[var(--text-primary)]">
                {alertConfig[currentAlert.type]?.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider">
                    {alertConfig[currentAlert.type]?.label}
                  </span>
                  <span className="text-xs text-[var(--text-muted)]">
                    {currentAlert.distanceMi} mi
                  </span>
                </div>
                <h3 className="font-display text-base text-[var(--text-primary)] mb-1">
                  {currentAlert.title}
                </h3>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  {currentAlert.message}
                </p>
                {currentAlert.type === 'incident' && (
                  <a
                    href={buildGoogleMapsLink(currentAlert)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 mt-2 px-3 py-1.5 bg-[var(--bg-elevated)] rounded-lg text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                  >
                    <ExternalLink className="w-3 h-3" />
                    Open in Google Maps
                  </a>
                )}
              </div>
              <button
                onClick={onDismiss}
                className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Compact bar: next checkpoint */}
      {!currentAlert && nextCheckpoint && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[var(--bg-surface)]/90 backdrop-blur-xl border border-[var(--ring-subtle)] rounded-xl px-4 py-3 flex items-center gap-3"
        >
          <Navigation className="w-4 h-4 text-[var(--accent-gold)]" />
          <span className="text-sm text-[var(--text-secondary)]">
            Next: <span className="text-[var(--text-primary)] font-medium">{nextCheckpoint.name}</span>
          </span>
          <span className="text-xs text-[var(--text-muted)] ml-auto">
            {nextCheckpoint.distanceMi} mi
          </span>
        </motion.div>
      )}
    </div>
  );
}
