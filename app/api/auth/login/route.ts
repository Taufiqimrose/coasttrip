import { NextRequest, NextResponse } from 'next/server';
import { compare } from 'bcryptjs';
import { sql } from '@/lib/db';
import { setSession } from '@/lib/session';

export async function POST(request: NextRequest) {
  try {
    const { username, password } = await request.json();

    if (!username || !password) {
      return NextResponse.json({ error: 'Missing credentials' }, { status: 400 });
    }

    const rows = await sql`
      SELECT id, username, password_hash, display_name FROM users WHERE username = ${username}
    `;

    if (rows.length === 0) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    const user = rows[0];
    const valid = await compare(password, user.password_hash as string);

    if (!valid) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    await setSession(user.id as string, user.display_name as string);

    return NextResponse.json({
      id: user.id,
      username: user.username,
      displayName: user.display_name,
    });
  } catch (err) {
    console.error('Login error:', err);
    return NextResponse.json({ error: 'Server error. Check database connection.' }, { status: 500 });
  }
}
