import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/session';
import { sql } from '@/lib/db';

interface Params {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: NextRequest, { params }: Params) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await params;
  const body = await request.json();

  // Verify access
  const access = await sql`
    SELECT 1 FROM stops s
    JOIN days d ON s.day_id = d.id
    JOIN trip_members tm ON tm.trip_id = d.trip_id
    WHERE s.id = ${id} AND tm.user_id = ${session.sub}
  `;
  if (access.length === 0) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const updates: string[] = [];
  const values: Record<string, unknown> = {};

  const allowedFields = ['name', 'lat', 'lng', 'scheduled_start', 'duration_min', 'kind', 'anchor_stop_id', 'offset_min', 'metadata'];
  for (const field of allowedFields) {
    if (body[field] !== undefined) {
      values[field] = field === 'metadata' ? JSON.stringify(body[field]) : body[field];
    }
  }

  if (Object.keys(values).length === 0) {
    return NextResponse.json({ error: 'No fields to update' }, { status: 400 });
  }

  // Build dynamic update -- for simplicity, update each field individually
  // Column names are from our allowlist so string interpolation is safe
  for (const [field, value] of Object.entries(values)) {
    // neon's sql() supports being called as sql(string, params) at runtime
    await (sql as unknown as (query: string, params: unknown[]) => Promise<unknown[]>)(
      `UPDATE stops SET "${field}" = $1 WHERE id = $2`,
      [value, id]
    );
  }

  const rows = await sql`SELECT * FROM stops WHERE id = ${id}`;
  return NextResponse.json(rows[0]);
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await params;

  const access = await sql`
    SELECT 1 FROM stops s
    JOIN days d ON s.day_id = d.id
    JOIN trip_members tm ON tm.trip_id = d.trip_id
    WHERE s.id = ${id} AND tm.user_id = ${session.sub}
  `;
  if (access.length === 0) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  await sql`DELETE FROM stops WHERE id = ${id}`;
  return NextResponse.json({ ok: true });
}
