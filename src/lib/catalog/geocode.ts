import { CITY_GPS, normalizeCity, type CatalogCity } from './limits';

export interface GeoPoint {
  lat: number;
  lng: number;
  source: 'nominatim' | 'city';
}

const UA = 'TivelaCatalog/1.0 (+https://tivela.ma; geocoding)';

export async function geocodeAddress(input: {
  address?: string | null;
  city?: string | null;
  neighborhood?: string | null;
  country?: 'MA' | 'AE' | null;
}): Promise<GeoPoint | null> {
  const city = normalizeCity(input.city);
  const query = [input.address, input.neighborhood, input.city, input.country === 'AE' ? 'United Arab Emirates' : 'Morocco']
    .filter(Boolean)
    .join(', ');

  if (query.length >= 6) {
    try {
      const url = new URL('https://nominatim.openstreetmap.org/search');
      url.searchParams.set('q', query);
      url.searchParams.set('format', 'json');
      url.searchParams.set('limit', '1');
      const response = await fetch(url, {
        headers: { 'User-Agent': UA, Accept: 'application/json' },
        signal: AbortSignal.timeout(8000)
      });
      if (response.ok) {
        const rows = (await response.json()) as Array<{ lat?: string; lon?: string }>;
        const lat = Number(rows[0]?.lat);
        const lng = Number(rows[0]?.lon);
        if (Number.isFinite(lat) && Number.isFinite(lng)) {
          return { lat, lng, source: 'nominatim' };
        }
      }
    } catch (error) {
      console.error('[geocode]', error);
    }
  }

  if (city) {
    const fallback = CITY_GPS[city as CatalogCity];
    return { lat: fallback.lat, lng: fallback.lng, source: 'city' };
  }
  return null;
}
