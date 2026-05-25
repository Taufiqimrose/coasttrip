import { NextResponse } from 'next/server';
import { getSession } from '@/lib/session';
import { sql } from '@/lib/db';
import { sendPush } from '@/lib/push';

export async function POST() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const rows = await sql`
    SELECT push_subscription FROM users WHERE id = ${session.sub}
  `;

  const sub = rows[0]?.push_subscription;
  if (!sub) return NextResponse.json({ error: 'No push subscription' }, { status: 400 });

  const ok = await sendPush(sub, {
    title: 'Coast Trip Test',
    body: 'Push notifications are working!',
    url: '/',
    tag: 'test',
  });

  return NextResponse.json({ ok });
}
