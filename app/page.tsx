import { getSession } from '@/lib/session';
import { sql } from '@/lib/db';
import { redirect } from 'next/navigation';
import { DayCard } from '@/components/DayCard';
import { EnablePushButton } from '@/components/EnablePushButton';
import { CopilotPreloader } from '@/components/CopilotPreloader';

export default async function HomePage() {
  const session = await getSession();
  if (!session) redirect('/login');

  const days = await sql`
    SELECT d.day_index, d.date, d.label, d.route_summary, d.target_arrival_local,
           d.start_lat, d.start_lng, d.end_lat, d.end_lng
    FROM days d
    JOIN trips t ON d.trip_id = t.id
    JOIN trip_members tm ON tm.trip_id = t.id
    WHERE tm.user_id = ${session.sub}
    ORDER BY d.day_index
  `;

  return (
    <main className="min-h-screen relative topo-pattern">
      {/* Warm ambient glow */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-[radial-gradient(ellipse,rgba(212,168,83,0.04),transparent_70%)] pointer-events-none" />

      <div className="relative max-w-2xl mx-auto px-5 py-10 md:py-20">
        {/* Header */}
        <header className="mb-12 md:mb-16">
          <p className="text-[var(--accent-gold)] text-xs tracking-[0.25em] uppercase mb-3 font-medium">
            Pacific Coast Highway
          </p>
          <h1 className="font-display text-5xl md:text-6xl text-[var(--text-primary)] tracking-[-0.02em] mb-4">
            Coast Trip
          </h1>
          <div className="flex items-center gap-3 text-[var(--text-muted)] text-sm">
            <span>Sacramento</span>
            <svg width="32" height="8" viewBox="0 0 32 8" fill="none" className="text-[var(--accent-gold)] opacity-60">
              <path d="M0 4h28m0 0l-3-3m3 3l-3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>Los Angeles</span>
            <svg width="32" height="8" viewBox="0 0 32 8" fill="none" className="text-[var(--accent-gold)] opacity-60">
              <path d="M0 4h28m0 0l-3-3m3 3l-3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>Sacramento</span>
          </div>
          <p className="text-[var(--text-muted)] text-sm mt-2">Jun 29 – Jul 1, 2026</p>
        </header>

        {/* Day cards */}
        <div className="space-y-5">
          {days.map((day: Record<string, unknown>) => (
            <DayCard
              key={day.day_index as number}
              dayIndex={day.day_index as number}
              date={new Date(day.date as string).toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })}
              label={day.label as string}
              routeSummary={day.route_summary as string | null}
              startLat={day.start_lat as number}
              startLng={day.start_lng as number}
              endLat={day.end_lat as number}
              endLng={day.end_lng as number}
              targetArrival={day.target_arrival_local as string | null}
            />
          ))}
        </div>

        {/* Copilot preloader + Push notifications */}
        <div className="mt-10 pt-8 border-t border-[var(--ring-subtle)] space-y-4">
          <CopilotPreloader />
          <EnablePushButton />
        </div>

        {/* Footer */}
        <footer className="mt-12 text-center">
          <p className="text-[var(--text-muted)] text-xs tracking-wide">
            Real-time highway alerts · AI-powered stops · Push notifications
          </p>
        </footer>
      </div>
    </main>
  );
}
