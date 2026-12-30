import { NextResponse } from 'next/server';

const VALHALLA = 'https://valhalla1.openstreetmap.de/isochrone';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const lat = Number(url.searchParams.get('lat'));
  const lng = Number(url.searchParams.get('lng'));
  const minutes = Math.min(45, Math.max(5, Number(url.searchParams.get('minutes') ?? 15)));
  const costing = url.searchParams.get('mode') === 'pedestrian' ? 'pedestrian' : 'auto';

  if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < 20 || lat > 38 || lng < -18 || lng > 58) {
    return NextResponse.json({ error: 'invalid-coordinates' }, { status: 400 });
  }

  const payload = {
    locations: [{ lat, lon: lng }],
    costing,
    contours: [{ time: minutes }],
    polygons: true
  };

  try {
    const response = await fetch(`${VALHALLA}?json=${encodeURIComponent(JSON.stringify(payload))}`, {
      headers: { Accept: 'application/json' },
      next: { revalidate: 3600 }
    });
    if (!response.ok) {
      return NextResponse.json({ error: 'isochrone-unavailable' }, { status: 502 });
    }
    const data = (await response.json()) as GeoJSON.FeatureCollection;
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: 'isochrone-unavailable' }, { status: 502 });
  }
}
