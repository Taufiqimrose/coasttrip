import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/session';
import { sql } from '@/lib/db';

export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const dayId = request.nextUrl.searchParams.get('day_id');
  if (!dayId) return NextResponse.json({ error: 'day_id required' }, { status: 400 });

  const stops = await sql`
    SELECT s.* FROM stops s
    JOIN days d ON s.day_id = d.id
    JOIN trip_members tm ON tm.trip_id = d.trip_id
    WHERE s.day_id = ${dayId} AND tm.user_id = ${session.sub}
    ORDER BY s.scheduled_start
  `;

  return NextResponse.json(stops);
}

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const { day_id, kind, name, lat, lng, scheduled_start, duration_min, anchor_stop_id, offset_min, metadata } = body;

  if (!day_id || !kind || !name || lat == null || lng == null || !scheduled_start) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }

  // Verify user has access to this day
  const access = await sql`
    SELECT 1 FROM days d
    JOIN trip_members tm ON tm.trip_id = d.trip_id
    WHERE d.id = ${day_id} AND tm.user_id = ${session.sub}
  `;
  if (access.length === 0) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const rows = await sql`
    INSERT INTO stops (day_id, kind, name, lat, lng, scheduled_start, duration_min, anchor_stop_id, offset_min, metadata, created_by)
    VALUES (${day_id}, ${kind}, ${name}, ${lat}, ${lng}, ${scheduled_start}, ${duration_min || 30}, ${anchor_stop_id || null}, ${offset_min || null}, ${JSON.stringify(metadata || {})}, ${session.sub})
    RETURNING *
  `;

  return NextResponse.json(rows[0], { status: 201 });
}
