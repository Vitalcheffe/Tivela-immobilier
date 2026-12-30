export const MAX_BROCHURE_BYTES = 50 * 1024 * 1024;
export const MAX_IMPORT_BYTES = 8 * 1024 * 1024;
export const MAX_FEED_BYTES = 8 * 1024 * 1024;
export const MAX_IMPORT_ROWS = 2000;
export const MAX_FEED_LISTINGS = 2000;
export const MAX_PDF_PAGES = 40;
export const MAX_PDF_IMAGES = 12;
export const MAX_GALLERY = 12;
export const CATALOG_JOB_BATCH = 3;
export const FEED_SYNC_BATCH = 4;

export const CATALOG_CITIES = ['casablanca', 'marrakech', 'rabat', 'tanger', 'agadir', 'dubai'] as const;
export type CatalogCity = (typeof CATALOG_CITIES)[number];

export const CITY_GPS: Record<CatalogCity, { lat: number; lng: number; country: 'MA' | 'AE'; currency: 'MAD' | 'AED' }> = {
  casablanca: { lat: 33.5731, lng: -7.5898, country: 'MA', currency: 'MAD' },
  marrakech: { lat: 31.6295, lng: -7.9811, country: 'MA', currency: 'MAD' },
  rabat: { lat: 34.0209, lng: -6.8416, country: 'MA', currency: 'MAD' },
  tanger: { lat: 35.7595, lng: -5.834, country: 'MA', currency: 'MAD' },
  agadir: { lat: 30.4278, lng: -9.5981, country: 'MA', currency: 'MAD' },
  dubai: { lat: 25.2048, lng: 55.2708, country: 'AE', currency: 'AED' }
};

export function isCatalogCity(value: string): value is CatalogCity {
  return (CATALOG_CITIES as readonly string[]).includes(value);
}

export function normalizeCity(raw: string | null | undefined): CatalogCity | null {
  if (!raw) return null;
  const key = raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z]+/g, '');
  const aliases: Record<string, CatalogCity> = {
    casablanca: 'casablanca',
    casa: 'casablanca',
    bouskoura: 'casablanca',
    anfa: 'casablanca',
    darbouazza: 'casablanca',
    marrakech: 'marrakech',
    marrakesh: 'marrakech',
    rabat: 'rabat',
    tanger: 'tanger',
    tangier: 'tanger',
    tanja: 'tanger',
    agadir: 'agadir',
    dubai: 'dubai',
    dubayy: 'dubai'
  };
  return aliases[key] ?? null;
}

export function publicMediaUrl(path: string): string {
  const base = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').replace(/\/$/, '');
  return `${base}/storage/v1/object/public/listing-media/${path}`;
}
