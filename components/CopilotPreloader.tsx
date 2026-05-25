'use client';

import { useEffect, useState } from 'react';
import { preloadCopilotData } from '@/lib/copilot-data';

export function CopilotPreloader() {
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready'>('idle');

  useEffect(() => {
    setStatus('loading');
    preloadCopilotData([1, 3]).then(() => setStatus('ready'));
  }, []);

  if (status === 'loading') {
    return (
      <p className="text-xs text-[var(--text-muted)] animate-pulse">
        Preparing copilot data...
      </p>
    );
  }

  if (status === 'ready') {
    return (
      <p className="text-xs text-[var(--accent-sage)]">
        Copilot data cached and ready
      </p>
    );
  }

  return null;
}
