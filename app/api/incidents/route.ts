import { NextResponse } from 'next/server';
import { getSession } from '@/lib/session';
import { sql } from '@/lib/db';

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const incidents = await sql`
    SELECT id, source, route, type_of_closure, type_of_work, severity, llm_summary,
           begin_lat, begin_lng, end_lat, end_lng, start_at, end_at, affects_trip
    FROM incidents
    WHERE affects_trip = true
    ORDER BY start_at DESC
  `;

  return NextResponse.json(incidents);
}
