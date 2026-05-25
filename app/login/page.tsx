'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || 'Login failed');
        return;
      }

      router.push('/');
      router.refresh();
    } catch {
      setError('Network error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden topo-pattern">
      {/* Decorative route line */}
      <svg
        className="absolute inset-0 w-full h-full opacity-[0.04]"
        viewBox="0 0 800 600"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
      >
        <path
          d="M 750 50 C 700 80, 650 120, 600 180 S 520 260, 480 300 S 420 360, 380 400 S 300 460, 250 490 S 150 530, 80 550"
          stroke="var(--accent-gold)"
          strokeWidth="2"
          strokeDasharray="8 6"
          fill="none"
        />
        <circle cx="750" cy="50" r="4" fill="var(--accent-gold)" />
        <circle cx="480" cy="300" r="3" fill="var(--accent-gold)" />
        <circle cx="80" cy="550" r="4" fill="var(--accent-gold)" />
      </svg>

      {/* Warm radial glow */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[radial-gradient(circle,rgba(212,168,83,0.04),transparent_70%)]" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-[radial-gradient(circle,rgba(224,122,95,0.03),transparent_70%)]" />

      <motion.div
        initial={{ opacity: 0, y: 32 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-sm px-6"
      >
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="mb-10 text-center"
        >
          <h1 className="font-display text-5xl text-[var(--text-primary)] mb-3 tracking-[-0.02em]">
            Coast Trip
          </h1>
          <div className="flex items-center justify-center gap-3 text-[var(--text-muted)] text-sm">
            <span>Sacramento</span>
            <svg width="24" height="8" viewBox="0 0 24 8" fill="none" className="text-[var(--accent-gold)]">
              <path d="M0 4h20m0 0l-3-3m3 3l-3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>Los Angeles</span>
          </div>
          <p className="text-[var(--text-muted)] text-xs mt-2 tracking-wide uppercase">
            Jun 29 – Jul 1, 2026
          </p>
        </motion.div>

        {/* Form */}
        <motion.form
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          onSubmit={handleSubmit}
          className="space-y-4"
        >
          <div>
            <label htmlFor="username" className="block text-xs text-[var(--text-secondary)] mb-1.5 tracking-wide uppercase">
              Username
            </label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-3 bg-[var(--bg-surface)] border border-[var(--ring-subtle)] rounded-xl text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-gold)] focus:ring-1 focus:ring-[var(--ring-focus)] transition-all duration-200"
              placeholder="username"
              autoComplete="username"
              required
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-xs text-[var(--text-secondary)] mb-1.5 tracking-wide uppercase">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 bg-[var(--bg-surface)] border border-[var(--ring-subtle)] rounded-xl text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-gold)] focus:ring-1 focus:ring-[var(--ring-focus)] transition-all duration-200"
              placeholder="........"
              autoComplete="current-password"
              required
            />
          </div>

          {error && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-[var(--accent-poppy)] text-sm text-center py-1"
            >
              {error}
            </motion.p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-[var(--accent-poppy)] hover:bg-[var(--accent-poppy)]/90 text-white font-medium rounded-xl transition-all duration-200 disabled:opacity-50 active:scale-[0.98] mt-2"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="opacity-25" />
                  <path d="M4 12a8 8 0 018-8" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                </svg>
                Signing in...
              </span>
            ) : 'Sign in'}
          </button>
        </motion.form>

        {/* Footer */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.8 }}
          className="text-center text-[var(--text-muted)] text-xs mt-8"
        >
          Pacific Coast Highway
        </motion.p>
      </motion.div>
    </div>
  );
}
