import { getSession } from '@/lib/session';
import { redirect } from 'next/navigation';
import { sql } from '@/lib/db';
import DayDetailClient from './DayDetailClient';

interface PageProps {
  params: Promise<{ index: string }>;
}

export default async function DayPage({ params }: PageProps) {
  const session = await getSession();
  if (!session) redirect('/login');

  const { index } = await params;
  const dayIndex = parseInt(index, 10);
  if (isNaN(dayIndex) || dayIndex < 1 || dayIndex > 3) redirect('/');

  const days = await sql`
    SELECT d.* FROM days d
    JOIN trips t ON d.trip_id = t.id
    JOIN trip_members tm ON tm.trip_id = t.id
    WHERE tm.user_id = ${session.sub} AND d.day_index = ${dayIndex}
  `;

  if (days.length === 0) redirect('/');
  const day = days[0];

  const stops = await sql`
    SELECT * FROM stops WHERE day_id = ${day.id} ORDER BY scheduled_start
  `;

  return (
    <DayDetailClient
      dayIndex={dayIndex}
      day={day}
      stops={stops}
      userId={session.sub}
    />
  );
}
