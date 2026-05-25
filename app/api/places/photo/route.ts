import { NextRequest, NextResponse } from 'next/server';

const API_KEY = process.env.GOOGLE_PLACES_API_KEY || '';

export async function GET(request: NextRequest) {
  const ref = request.nextUrl.searchParams.get('ref');
  const maxHeight = request.nextUrl.searchParams.get('maxHeight') || '400';

  if (!ref) {
    return NextResponse.json({ error: 'ref parameter required' }, { status: 400 });
  }

  if (!API_KEY) {
    return NextResponse.json({ error: 'Google Places API not configured' }, { status: 503 });
  }

  const url = `https://places.googleapis.com/v1/${ref}/media?maxHeightPx=${maxHeight}&key=${API_KEY}`;

  const res = await fetch(url);
  if (!res.ok) {
    return NextResponse.json({ error: 'Photo not found' }, { status: 404 });
  }

  const contentType = res.headers.get('content-type') || 'image/jpeg';
  const buffer = await res.arrayBuffer();

  return new NextResponse(buffer, {
    headers: {
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=86400, s-maxage=604800',
    },
  });
}
