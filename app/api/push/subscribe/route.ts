import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/session';
import { sql } from '@/lib/db';

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const subscription = await request.json();

  await sql`
    UPDATE users SET push_subscription = ${JSON.stringify(subscription)}
    WHERE id = ${session.sub}
  `;

  return NextResponse.json({ ok: true });
}
