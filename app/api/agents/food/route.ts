import { NextRequest, NextResponse } from 'next/server';
import { generateObject } from 'ai';
import { gateway } from '@ai-sdk/gateway';
import { z } from 'zod/v4';
import { getSession } from '@/lib/session';

const FoodOptionsSchema = z.object({
  options: z.array(z.object({
    name: z.string(),
    type: z.enum(['fast', 'restaurant']),
    cuisine: z.string(),
    rating: z.number(),
    price_level: z.number().min(1).max(4),
    open_now: z.boolean(),
    address: z.string(),
    lat: z.number(),
    lng: z.number(),
    why_recommend: z.string(),
    google_maps_url: z.string().optional(),
  })).max(5),
});

async function generateFoodOptions(params: {
  lat: number; lng: number; radius_mi?: number;
  preference?: string; meal?: string; open_at?: string; party_size?: number;
}) {
  const { lat, lng, radius_mi, preference, meal, open_at, party_size } = params;

  const { object } = await generateObject({
    model: gateway('google/gemini-2.5-flash'),
    schema: FoodOptionsSchema,
    prompt: `Suggest ${preference === 'fast' ? 'fast food' : 'sit-down restaurant'} options for ${meal || 'lunch'} near ${lat}, ${lng} within ${radius_mi || 5} miles.

Party size: ${party_size || 3}
Time: ${open_at || 'noon'}
Preference: ${preference || 'fast'}

Return up to 5 options with name, type, cuisine, estimated rating (1-5), price level (1-4), whether likely open, address, lat/lng, and a short recommendation reason. Include Google Maps URL if known.`,
  });

  return object;
}

export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const sp = request.nextUrl.searchParams;
  const result = await generateFoodOptions({
    lat: parseFloat(sp.get('lat') || '35.28'),
    lng: parseFloat(sp.get('lng') || '-120.66'),
    radius_mi: parseInt(sp.get('radius_mi') || '5', 10),
    preference: sp.get('preference') || 'fast',
    meal: sp.get('meal') || 'lunch',
    party_size: parseInt(sp.get('party_size') || '3', 10),
  });
  return NextResponse.json(result);
}

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const result = await generateFoodOptions(body);
  return NextResponse.json(result);
}
