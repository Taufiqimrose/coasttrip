import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/session';
import { getCheckpointsForDay } from '@/lib/checkpoints';

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const { day_index } = body;

  const checkpoints = getCheckpointsForDay(day_index);

  if (checkpoints.length === 0) {
    return NextResponse.json({ checkpoints: [], message: 'No checkpoints for this day' });
  }

  return NextResponse.json({ checkpoints });
}
