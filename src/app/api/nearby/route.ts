import { NextResponse } from 'next/server';
import { nearbyPois } from '@/lib/poi/overpass';

export const runtime = 'nodejs';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const lat = Number(url.searchParams.get('lat'));
  const lng = Number(url.searchParams.get('lng'));
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return NextResponse.json({ error: 'invalid_coords' }, { status: 400 });
  }
  const items = await nearbyPois(lat, lng);
  return NextResponse.json({ items });
}
