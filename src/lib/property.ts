import type { ListingIntent, Property } from './types';

export function listingIntentOf(p: Property): ListingIntent {
  if (p.listing_intent) return p.listing_intent;
  if (p.status === 'off_plan' || p.category === 'off_plan') return 'off_plan';
  return 'sale';
}

export function bathroomsOf(p: Property): { min: number | null; max: number | null } {
  if (p.bathrooms_min != null || p.bathrooms_max != null) {
    return { min: p.bathrooms_min ?? p.bathrooms_max ?? null, max: p.bathrooms_max ?? p.bathrooms_min ?? null };
  }
  if (p.bedrooms_min == null) return { min: null, max: null };
  const min = Math.max(1, p.bedrooms_min - (p.bedrooms_min >= 4 ? 1 : 0));
  const max = p.bedrooms_max == null ? min : Math.max(min, p.bedrooms_max - (p.bedrooms_max >= 4 ? 1 : 0));
  return { min, max };
}

export function floorsOf(p: Property): number {
  if (p.category === 'villa') return 2;
  if (p.category === 'terrain') return 0;
  return 1;
}

export function yearBuiltOf(p: Property): number {
  const n = Number(p.id.replace(/\D/g, '')) || 1;
  return 2016 + (n % 9);
}

export function lotSizeOf(p: Property): number {
  if (p.category === 'terrain') return p.surface_max;
  if (p.category === 'villa') return Math.round(p.surface_max * 2.4);
  return p.surface_max;
}

export function pricePerSqm(p: Property): number {
  const area = Math.max(1, Math.round((p.surface_min + p.surface_max) / 2));
  return Math.round(p.base_price / area);
}

export function coverOf(p: Property): string {
  return p.gallery.find((g) => g.src)?.src ?? '/media/editorial/villa-pool-white.jpg';
}

export function gallerySrcs(p: Property): string[] {
  const srcs = p.gallery.map((g) => g.src).filter((s): s is string => Boolean(s));
  return srcs.length ? srcs : ['/media/editorial/villa-pool-white.jpg'];
}
