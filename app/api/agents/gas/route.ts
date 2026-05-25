import { NextRequest, NextResponse } from 'next/server';
import { generateObject } from 'ai';
import { gateway } from '@ai-sdk/gateway';
import { z } from 'zod/v4';
import { getSession } from '@/lib/session';

const GasStopsSchema = z.object({
  stops: z.array(z.object({
    name: z.string(),
    brand: z.string(),
    address: z.string(),
    lat: z.number(),
    lng: z.number(),
    mile_marker_on_route: z.number(),
    expected_fuel_remaining_gal: z.number(),
    detour_minutes: z.number(),
    reason: z.string(),
  })),
});

async function generateGasStops(day_index: number) {

  const isDay1 = day_index === 1;
  const route = isDay1 ? 'CA-1 (PCH) from Sacramento to Los Angeles' : 'I-5 from Los Angeles to Sacramento';
  const distance = isDay1 ? 500 : 380;
  const numStops = isDay1 ? 4 : 2;
  const derating = isDay1 ? 0.80 : 1.0;

  const { object } = await generateObject({
    model: gateway('openai/gpt-4o-mini'),
    schema: GasStopsSchema,
    prompt: `Plan ${numStops} optimal gas stops for a road trip on ${route}.

Vehicle specs: 32 mpg combined, 10 gallon tank, 320 mi theoretical range.
PCH derating factor: ${derating} (curves, elevation, AC use, photo-stop idling).
Practical range: ${Math.round(320 * derating)} miles.
Total distance: ~${distance} miles.

Requirements:
- Each stop should be within 220 practical miles of the prior fill-up
- Prefer reliable brands: Chevron, Shell, 76
- Minimize detour from route
- Consider proximity to planned activity stops

Return exactly ${numStops} stops with name, brand, address, lat/lng, approximate mile marker, expected fuel remaining in gallons at arrival, detour minutes, and a short reason.`,
  });

  return object;
}

export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const dayIndex = parseInt(request.nextUrl.searchParams.get('day_index') || '1', 10);
  const result = await generateGasStops(dayIndex);
  return NextResponse.json(result);
}

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const result = await generateGasStops(body.day_index);
  return NextResponse.json(result);
}
