import { getSupabase, getSupabaseAdmin } from '@/lib/data';
import { nearbyPois, type NearbyPoi } from '@/lib/poi/overpass';

export type QuartierPoi = NearbyPoi & { group: 'school' | 'transport' | 'beach' | 'health' | 'shop' | 'other' };

const TTL_MS = 7 * 24 * 60 * 60 * 1000;

function groupOf(kind: string): QuartierPoi['group'] {
  if (kind === 'school' || kind === 'kindergarten' || kind === 'university') return 'school';
  if (kind === 'station' || kind === 'halt' || kind === 'bus_station' || kind === 'subway_entrance') return 'transport';
  if (kind === 'beach') return 'beach';
  if (kind === 'hospital' || kind === 'pharmacy' || kind === 'clinic') return 'health';
  if (kind === 'supermarket' || kind === 'mall') return 'shop';
  return 'other';
}

async function fetchQuartierPois(lat: number, lng: number): Promise<QuartierPoi[]> {
  const base = await nearbyPois(lat, lng);
  const extra = await overpassBeachesAndTransit(lat, lng);
  const merged = [...base, ...extra];
  const seen = new Set<string>();
  return merged
    .filter((item) => {
      if (seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    })
    .map((item) => ({ ...item, group: groupOf(item.kind) }));
}

async function overpassBeachesAndTransit(lat: number, lng: number): Promise<NearbyPoi[]> {
  const query = `
    [out:json][timeout:12];
    (
      node(around:2500,${lat},${lng})[natural=beach];
      way(around:2500,${lat},${lng})[natural=beach];
      node(around:1500,${lat},${lng})[amenity=school];
      node(around:1500,${lat},${lng})[railway=station];
      node(around:1500,${lat},${lng})[public_transport=station];
    );
    out center 20;
  `;
  try {
    const response = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
      body: `data=${encodeURIComponent(query)}`,
      next: { revalidate: 604800 }
    });
    if (!response.ok) return [];
    const payload = (await response.json()) as {
      elements?: { id: number; lat?: number; lon?: number; center?: { lat: number; lon: number }; tags?: Record<string, string> }[];
    };
    return (payload.elements ?? [])
      .map((item) => {
        const plat = item.lat ?? item.center?.lat;
        const plng = item.lon ?? item.center?.lon;
        const name = item.tags?.name;
        if (plat == null || plng == null || !name) return null;
        const kind = item.tags?.natural === 'beach' ? 'beach' : item.tags?.amenity || item.tags?.railway || item.tags?.public_transport || 'place';
        return { id: `x-${item.id}`, name, kind, lat: plat, lng: plng };
      })
      .filter((item): item is NearbyPoi => Boolean(item));
  } catch {
    return [];
  }
}

export async function getQuartierPois(city: string, zone: string, lat: number, lng: number): Promise<QuartierPoi[]> {
  const supabase = getSupabase();
  if (supabase) {
    const { data } = await supabase
      .from('neighborhood_poi_cache')
      .select('items, fetched_at')
      .eq('city', city)
      .eq('zone', zone)
      .maybeSingle();
    if (data?.items && data.fetched_at && Date.now() - new Date(data.fetched_at).getTime() < TTL_MS) {
      return data.items as QuartierPoi[];
    }
  }

  const items = await fetchQuartierPois(lat, lng);
  const admin = getSupabaseAdmin();
  if (admin && items.length) {
    await admin.from('neighborhood_poi_cache').upsert(
      {
        city,
        zone,
        lat,
        lng,
        items,
        source: 'openstreetmap-overpass',
        fetched_at: new Date().toISOString()
      },
      { onConflict: 'city,zone' }
    );
  }
  return items;
}
