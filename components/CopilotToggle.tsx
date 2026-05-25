'use client';

import { Navigation, NavigationOff } from 'lucide-react';

interface CopilotToggleProps {
  active: boolean;
  onToggle: () => void;
  isReady: boolean;
}

export function CopilotToggle({ active, onToggle, isReady }: CopilotToggleProps) {
  return (
    <button
      onClick={onToggle}
      disabled={!isReady}
      className={`flex items-center gap-2 px-3 py-2 rounded-full backdrop-blur-md border transition-all duration-200 text-sm ${
        active
          ? 'bg-[var(--accent-gold)]/20 border-[var(--accent-gold)]/30 text-[var(--accent-gold)]'
          : 'bg-[var(--bg-surface)]/80 border-[var(--ring-subtle)] text-[var(--text-muted)]'
      } ${!isReady ? 'opacity-50 cursor-not-allowed' : 'hover:border-[var(--accent-gold)]/30'}`}
    >
      {active ? (
        <Navigation className="w-4 h-4" />
      ) : (
        <NavigationOff className="w-4 h-4" />
      )}
      <span className="hidden sm:inline">
        {!isReady ? 'Loading...' : active ? 'Copilot ON' : 'Copilot'}
      </span>
    </button>
  );
}
