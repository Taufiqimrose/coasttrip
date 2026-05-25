import { NextRequest, NextResponse } from 'next/server';
import { generateObject } from 'ai';
import { gateway } from '@ai-sdk/gateway';
import { z } from 'zod/v4';
import { getSession } from '@/lib/session';

const SpotSchema = z.object({
  spots: z.array(z.object({
    name: z.string(),
    lat: z.number(),
    lng: z.number(),
    why: z.string().max(280),
    best_time_of_day: z.enum(['sunrise', 'morning', 'midday', 'golden', 'sunset', 'night']),
    drone_allowed: z.enum(['yes', 'no', 'restricted', 'unknown']),
    drone_restriction_reason: z.string().optional(),
    google_place_id: z.string().optional(),
    detour_minutes_from_route: z.number(),
  })).max(6),
});

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const { lat, lng, radius_mi, time_of_day, date, drone_interest } = body;

  const { object } = await generateObject({
    model: gateway('anthropic/claude-sonnet-4-5'),
    schema: SpotSchema,
    prompt: `You suggest photo/drone spots for a Pacific Coast road trip. For each spot return: name, coords, 2-sentence "why", drone-legality flag, best time.

Drone restrictions to check (return 'restricted' if ANY apply):
(a) FAA controlled airspace under 400 ft
(b) National Park boundary — NPS-wide ban under 36 CFR 1.5
(c) CA State Park wilderness areas, cultural preserves, natural preserves — Cal. Code Regs. tit. 14, §4351
(d) Monterey Bay National Marine Sanctuary overflight rule — motorized aircraft prohibited below 1,000 feet on Big Sur coast (CCR 4319; CFR 922.132)
(e) Los Padres NF Wilderness (Ventana, Silver Peak) — Section 4(c) Wilderness Act
(f) Posted park district orders (e.g. Santa Cruz District Order No. 715-001-17)

Never claim drone-legal without naming the source. Default to 'unknown' if unsure.

Search area: ${radius_mi || 10} miles around ${lat}, ${lng}
Time of day: ${time_of_day || 'golden'}
Date: ${date || '2026-06-29'}
Drone interest: ${drone_interest ? 'yes' : 'no'}

Return up to 6 spots.`,
  });

  return NextResponse.json(object);
}
