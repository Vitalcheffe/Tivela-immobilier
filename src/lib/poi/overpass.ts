export type NearbyPoi = {
  id: string;
  name: string;
  kind: string;
  lat: number;
  lng: number;
};

const cache = new Map<string, { at: number; items: NearbyPoi[] }>();
const TTL_MS = 7 * 24 * 60 * 60 * 1000;

function kindOf(tags: Record<string, string> | undefined): string {
  if (!tags) return 'place';
  return tags.amenity || tags.shop || tags.leisure || tags.public_transport || tags.railway || 'place';
}

export async function nearbyPois(lat: number, lng: number): Promise<NearbyPoi[]> {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return [];
  const key = `${lat.toFixed(4)},${lng.toFixed(4)}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.items;

  const query = `
    [out:json][timeout:12];
    (
      node(around:1200,${lat},${lng})[amenity~"school|hospital|pharmacy|bank|place_of_worship"];
      node(around:1200,${lat},${lng})[shop~"supermarket|mall"];
      node(around:900,${lat},${lng})[railway=station];
      node(around:900,${lat},${lng})[public_transport=station];
    );
    out body 24;
  `;

  const endpoints = [
    'https://overpass-api.de/api/interpreter',
    'https://overpass.kumi.systems/api/interpreter',
    'https://overpass.private.coffee/api/interpreter'
  ];

  try {
    let response: Response | null = null;
    for (const endpoint of endpoints) {
      try {
        const attempt = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
          body: `data=${encodeURIComponent(query)}`,
          next: { revalidate: 604800 }
        });
        if (attempt.ok) {
          response = attempt;
          break;
        }
      } catch {
        /* try next mirror */
      }
    }
    if (response?.ok) {
      const payload = (await response.json()) as {
        elements?: { id: number; lat?: number; lon?: number; tags?: Record<string, string> }[];
      };
      const items = (payload.elements ?? [])
        .filter((item) => item.lat != null && item.lon != null && item.tags?.name)
        .slice(0, 12)
        .map((item) => ({
          id: String(item.id),
          name: item.tags!.name,
          kind: kindOf(item.tags),
          lat: item.lat!,
          lng: item.lon!
        }));
      if (items.length) {
        cache.set(key, { at: Date.now(), items });
        return items;
      }
    }
    const fallback = await nominatimNearby(lat, lng);
    cache.set(key, { at: Date.now(), items: fallback });
    return fallback;
  } catch {
    return hit?.items ?? [];
  }
}

async function nominatimNearby(lat: number, lng: number): Promise<NearbyPoi[]> {
  const delta = 0.02;
  const viewbox = `${lng - delta},${lat + delta},${lng + delta},${lat - delta}`;
  const queries = ['pharmacy', 'school', 'hospital', 'supermarket'];
  const items: NearbyPoi[] = [];
  for (const q of queries) {
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=3&bounded=1&viewbox=${encodeURIComponent(viewbox)}&q=${encodeURIComponent(q)}`;
      const response = await fetch(url, {
        headers: { 'User-Agent': 'TivelaImmobilier/1.0 (+https://tivela.ma)' },
        next: { revalidate: 604800 }
      });
      if (!response.ok) continue;
      const rows = (await response.json()) as Array<{ osm_id?: number; name?: string; type?: string; lat?: string; lon?: string }>;
      for (const row of rows) {
        if (!row.name || !row.lat || !row.lon) continue;
        items.push({
          id: String(row.osm_id ?? `${q}-${row.lat}`),
          name: row.name,
          kind: row.type || q,
          lat: Number(row.lat),
          lng: Number(row.lon)
        });
        if (items.length >= 12) return items;
      }
    } catch {
      /* next query */
    }
  }
  return items;
}
