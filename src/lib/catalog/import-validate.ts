import { normalizeCity } from './limits';

export const IMPORT_FIELDS = [
  'reference',
  'title',
  'description',
  'city',
  'neighborhood',
  'category',
  'price',
  'currency',
  'surface',
  'bedrooms',
  'bathrooms',
  'lat',
  'lng',
  'images',
  'intent'
] as const;

export type ImportField = (typeof IMPORT_FIELDS)[number];

export interface NormalizedListing {
  reference: string | null;
  title: string;
  description: string;
  city: string;
  neighborhood: string | null;
  category: 'villa' | 'penthouse' | 'terrain' | 'off_plan';
  price: number;
  currency: 'MAD' | 'AED';
  surface: number;
  bedrooms: number | null;
  bathrooms: number | null;
  lat: number | null;
  lng: number | null;
  images: string[];
  intent: 'sale' | 'rent' | 'off_plan';
}

const HEADER_ALIASES: Record<string, ImportField> = {
  reference: 'reference',
  ref: 'reference',
  id: 'reference',
  external_id: 'reference',
  title: 'title',
  titre: 'title',
  name: 'title',
  description: 'description',
  desc: 'description',
  city: 'city',
  ville: 'city',
  neighborhood: 'neighborhood',
  quartier: 'neighborhood',
  zone: 'neighborhood',
  category: 'category',
  type: 'category',
  categorie: 'category',
  price: 'price',
  prix: 'price',
  currency: 'currency',
  devise: 'currency',
  surface: 'surface',
  area: 'surface',
  m2: 'surface',
  bedrooms: 'bedrooms',
  chambres: 'bedrooms',
  rooms: 'bedrooms',
  bathrooms: 'bathrooms',
  sdb: 'bathrooms',
  lat: 'lat',
  latitude: 'lat',
  lng: 'lng',
  lon: 'lng',
  longitude: 'lng',
  images: 'images',
  photos: 'images',
  image: 'images',
  intent: 'intent',
  transaction: 'intent'
};

export function suggestMapping(headers: string[]): Record<string, ImportField | ''> {
  const mapping: Record<string, ImportField | ''> = {};
  for (const header of headers) {
    const key = header
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '');
    mapping[header] = HEADER_ALIASES[key] ?? '';
  }
  return mapping;
}

function asNumber(value: string | undefined): number | null {
  if (!value) return null;
  const cleaned = value.replace(/\s/g, '').replace(',', '.');
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : null;
}

function asCategory(value: string | undefined): NormalizedListing['category'] | null {
  const key = (value || '').toLowerCase();
  if (['villa', 'maison', 'house'].includes(key)) return 'villa';
  if (['penthouse', 'attique'].includes(key)) return 'penthouse';
  if (['terrain', 'land', 'lot'].includes(key)) return 'terrain';
  if (['off_plan', 'off-plan', 'programme', 'neuf'].includes(key)) return 'off_plan';
  if (!key) return 'villa';
  return null;
}

export function applyMapping(row: Record<string, string>, mapping: Record<string, string>): Record<ImportField, string> {
  const out = Object.fromEntries(IMPORT_FIELDS.map((field) => [field, ''])) as Record<ImportField, string>;
  for (const [header, field] of Object.entries(mapping)) {
    if (!field || !(IMPORT_FIELDS as readonly string[]).includes(field)) continue;
    out[field as ImportField] = row[header] ?? '';
  }
  return out;
}

export function validateImportRow(mapped: Record<ImportField, string>): { ok: true; value: NormalizedListing } | { ok: false; errors: string[] } {
  const errors: string[] = [];
  const title = mapped.title.trim();
  const description = mapped.description.trim();
  const city = normalizeCity(mapped.city);
  const category = asCategory(mapped.category);
  const price = asNumber(mapped.price);
  const surface = asNumber(mapped.surface);
  const currencyRaw = mapped.currency.trim().toUpperCase();
  const currency = currencyRaw === 'AED' || currencyRaw === 'MAD' ? currencyRaw : city === 'dubai' ? 'AED' : 'MAD';

  if (title.length < 4) errors.push('titre trop court');
  if (description.length < 20) errors.push('description trop courte');
  if (!city) errors.push('ville hors corridor catalogue');
  if (!category) errors.push('catégorie inconnue');
  if (price == null || price <= 0) errors.push('prix invalide');
  if (surface == null || surface <= 0) errors.push('surface invalide');

  if (errors.length || !city || !category || price == null || surface == null) {
    return { ok: false, errors };
  }

  const images = mapped.images
    .split(/[|,]/)
    .map((item) => item.trim())
    .filter((item) => /^https?:\/\//i.test(item))
    .slice(0, 12);

  return {
    ok: true,
    value: {
      reference: mapped.reference.trim() || null,
      title,
      description,
      city,
      neighborhood: mapped.neighborhood.trim() || null,
      category,
      price,
      currency,
      surface: Math.round(surface),
      bedrooms: asNumber(mapped.bedrooms),
      bathrooms: asNumber(mapped.bathrooms),
      lat: asNumber(mapped.lat),
      lng: asNumber(mapped.lng),
      images,
      intent: mapped.intent.toLowerCase() === 'rent' ? 'rent' : category === 'off_plan' ? 'off_plan' : 'sale'
    }
  };
}
