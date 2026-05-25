import { NextRequest, NextResponse } from 'next/server';
import { generateObject } from 'ai';
import { gateway } from '@ai-sdk/gateway';
import { z } from 'zod/v4';
import { getSession } from '@/lib/session';
import { getSegmentById } from '@/lib/route-segments';
import { enrichCandidates, photoProxyUrl } from '@/lib/google-places';
import { getCuratedStopsForDay } from '@/lib/curated-stops';

const CandidateSchema = z.object({
  candidates: z.array(z.object({
    name: z.string(),
    lat: z.number(),
    lng: z.number(),
    reason: z.string().max(280),
    drone_allowed: z.enum(['yes', 'no', 'restricted', 'unknown']).optional(),
  })).max(8),
});

const MODEL_MAP: Record<string, string> = {
  view: 'anthropic/claude-sonnet-4-5',
  stop: 'anthropic/claude-sonnet-4-5',
  food: 'google/gemini-2.5-flash',
  gas: 'google/gemini-2.5-flash',
};

function buildPrompt(kind: string, segment: ReturnType<typeof getSegmentById>): string {
  if (!segment) return '';

  const corridor = `along the route from ${segment.startLabel} to ${segment.endLabel} (approximately ${segment.startLat},${segment.startLng} to ${segment.endLat},${segment.endLng}, ~${segment.distanceMi} miles)`;

  if (kind === 'view' || kind === 'stop') {
    return `Suggest 8 specific places worth stopping at ${corridor}. Focus on:
- Dramatic overlooks and scenic viewpoints
- Historic sites and landmarks
- Unique roadside attractions
- Hidden local favorites that aren't in every guidebook
- Iconic photography spots

NOT generic city centers. NOT chain businesses. NOT places that require tickets booked weeks ahead.
Each suggestion must be a specific named place (not "the coast near X" but "Bixby Bridge Vista Point").

For each, provide: name, approximate lat/lng, and a 2-sentence reason explaining what makes it special and when to visit.
${kind === 'view' ? '\nAlso assess drone legality for each location. Check for: NPS boundaries (drone ban), CA State Park restrictions, FAA controlled airspace, National Marine Sanctuary overflight rules. Default to "unknown" if unsure.' : ''}`;
  }

  if (kind === 'food') {
    return `Suggest 8 restaurants, cafes, or food spots ${corridor}. Focus on:
- Local institutions and beloved diners (not chains)
- Places with a story or history
- Regional cuisine that matches the area
- Mix of quick stops (under 20 min) and sit-down options
- Places real locals eat at, not just tourist traps

NOT Starbucks, McDonald's, Subway, or any national chain.
Each must be a real, named restaurant with a physical address.
Include approximate lat/lng and a 2-sentence reason explaining what to order and why it's worth the stop.`;
  }

  if (kind === 'gas') {
    return `Suggest 8 gas stations ${corridor} that are:
- Along or very near the route (under 5 minutes detour)
- Reliable brands (Chevron, Shell, 76, Arco)
- Spaced to prevent running empty (every 80-100 miles on PCH, every 120 miles on I-5)

For each, provide: station name with brand, approximate lat/lng, and a short reason (proximity to route, price competitiveness, or co-located amenities).`;
  }

  return `Suggest 8 notable places to stop ${corridor}. Specific named locations only, not cities or regions.`;
}

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const { segment_id, kind } = body;

  if (!segment_id || !kind) {
    return NextResponse.json({ error: 'segment_id and kind are required' }, { status: 400 });
  }

  const segment = getSegmentById(segment_id);
  if (!segment) {
    return NextResponse.json({ error: 'Invalid segment_id' }, { status: 400 });
  }

  const model = MODEL_MAP[kind] || MODEL_MAP.food;
  const prompt = buildPrompt(kind, segment);

  let candidates: Array<{ name: string; lat: number; lng: number; reason: string; drone_allowed?: string }>;

  try {
    const { object } = await generateObject({
      model: gateway(model),
      schema: CandidateSchema,
      prompt,
    });
    candidates = object.candidates;
  } catch {
    const curated = getCuratedStopsForDay(segment.dayIndex)
      .filter((c) => kind === 'stop' || c.kind === kind)
      .slice(0, 6)
      .map((c) => ({
        name: c.name,
        lat: c.lat,
        lng: c.lng,
        reason: c.note,
        drone_allowed: c.drone_allowed,
      }));
    return NextResponse.json({ suggestions: curated, fallback: true });
  }

  const enriched = await enrichCandidates(candidates, 6);

  if (enriched.length < 3) {
    try {
      const { object: retry } = await generateObject({
        model: gateway(model),
        schema: CandidateSchema,
        prompt: prompt + '\n\nFocus on well-known, popular, easy-to-find places. Avoid obscure spots.',
      });
      const moreEnriched = await enrichCandidates(retry.candidates, 6 - enriched.length);
      enriched.push(...moreEnriched);
    } catch {
      // supplement with curated
      const curated = getCuratedStopsForDay(segment.dayIndex)
        .filter((c) => kind === 'stop' || c.kind === kind)
        .slice(0, 6 - enriched.length);
      for (const c of curated) {
        enriched.push({
          googlePlaceId: '',
          name: c.name,
          address: '',
          lat: c.lat,
          lng: c.lng,
          photoRef: null,
          rating: null,
          reviewCount: null,
          openNow: null,
        });
      }
    }
  }

  const candidateMap = new Map(candidates.map((c) => [c.name.toLowerCase(), c]));

  const suggestions = enriched.map((place) => {
    const original = candidateMap.get(place.name.toLowerCase());
    return {
      name: place.name,
      lat: place.lat,
      lng: place.lng,
      kind,
      reason: original?.reason || '',
      photo_url: place.photoRef ? photoProxyUrl(place.photoRef) : null,
      rating: place.rating,
      review_count: place.reviewCount,
      open_now: place.openNow,
      address: place.address,
      drone_allowed: original?.drone_allowed,
      google_place_id: place.googlePlaceId,
    };
  });

  return NextResponse.json({ suggestions });
}
