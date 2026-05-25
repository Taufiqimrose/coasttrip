'use client';

import { useState, useEffect } from 'react';
import { Bell, BellOff, Share } from 'lucide-react';

export function EnablePushButton() {
  const [permission, setPermission] = useState<'default' | 'granted' | 'denied'>('default');
  const [isStandalone, setIsStandalone] = useState(true);
  const [isIOS, setIsIOS] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    setPermission(Notification.permission);
    const ios = /iPad|iPhone|iPod/.test(navigator.userAgent);
    setIsIOS(ios);
    setIsStandalone(
      window.matchMedia('(display-mode: standalone)').matches ||
      (navigator as unknown as { standalone?: boolean }).standalone === true
    );
  }, []);

  async function subscribe() {
    setLoading(true);
    try {
      const perm = await Notification.requestPermission();
      setPermission(perm);
      if (perm !== 'granted') return;

      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY,
      });

      await fetch('/api/push/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sub.toJSON()),
      });
    } catch (err) {
      console.error('Push subscribe failed:', err);
    } finally {
      setLoading(false);
    }
  }

  if (isIOS && !isStandalone) {
    return (
      <div className="bg-[var(--bg-surface)] border border-[var(--ring-subtle)] rounded-xl p-4">
        <div className="flex items-center gap-2.5 mb-2">
          <div className="w-8 h-8 rounded-full bg-[var(--accent-gold)]/10 flex items-center justify-center">
            <Share className="w-4 h-4 text-[var(--accent-gold)]" />
          </div>
          <span className="font-medium text-[var(--text-primary)] text-sm">Install for notifications</span>
        </div>
        <p className="text-[var(--text-muted)] text-xs leading-relaxed ml-[42px]">
          Tap the share button <Share className="w-3 h-3 inline" /> in Safari, then &quot;Add to Home Screen&quot;.
          Push notifications require the home screen app on iOS.
        </p>
      </div>
    );
  }

  if (permission === 'granted') {
    return (
      <div className="flex items-center gap-2.5 text-sm text-[var(--accent-sage)]">
        <div className="w-8 h-8 rounded-full bg-[var(--accent-sage)]/10 flex items-center justify-center">
          <Bell className="w-4 h-4" />
        </div>
        <div>
          <p className="font-medium">Notifications enabled</p>
          <p className="text-xs text-[var(--text-muted)]">Highway alerts will arrive in real-time</p>
        </div>
      </div>
    );
  }

  if (permission === 'denied') {
    return (
      <div className="flex items-center gap-2.5 text-sm text-[var(--accent-poppy)]">
        <div className="w-8 h-8 rounded-full bg-[var(--accent-poppy)]/10 flex items-center justify-center">
          <BellOff className="w-4 h-4" />
        </div>
        <div>
          <p className="font-medium">Notifications blocked</p>
          <p className="text-xs text-[var(--text-muted)]">Enable in browser settings to receive highway alerts</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <div className="flex-1">
        <p className="text-sm font-medium text-[var(--text-primary)]">Highway alerts</p>
        <p className="text-xs text-[var(--text-muted)]">Get notified about closures and incidents on your route</p>
      </div>
      <button
        onClick={subscribe}
        disabled={loading}
        className="flex items-center gap-2 px-4 py-2.5 bg-[var(--accent-gold)] hover:bg-[var(--accent-gold)]/90 text-[var(--bg-deep)] text-sm font-semibold rounded-xl transition-all duration-200 disabled:opacity-50 active:scale-95"
      >
        <Bell className="w-4 h-4" />
        {loading ? 'Enabling...' : 'Enable'}
      </button>
    </div>
  );
}
