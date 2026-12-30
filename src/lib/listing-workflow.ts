export const LISTING_STATES = ['draft', 'submitted', 'published', 'rejected'] as const;
export type ListingState = (typeof LISTING_STATES)[number];

export const SUPPLY_ROLES = ['seller', 'agent', 'agency_owner', 'agency_member'] as const;

export function isListingState(value: unknown): value is ListingState {
  return typeof value === 'string' && (LISTING_STATES as readonly string[]).includes(value);
}

export function canManageSupply(role: string): boolean {
  return (SUPPLY_ROLES as readonly string[]).includes(role);
}

export function slugifyListing(title: string): string {
  const slug = title
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);
  return slug || 'annonce';
}

/** Premium ou managed, et organisation vérifiée quand il y en a une. */
export function mayAutoPublish(input: {
  role: string;
  accountTier?: string | null;
  managed?: boolean | null;
  agencyVerified?: boolean | null;
  agencySuspended?: boolean | null;
  agencyTier?: string | null;
  agencyManaged?: boolean | null;
}): boolean {
  if (input.role === 'developer') {
    return input.managed === true || input.accountTier === 'premium';
  }
  if (input.role === 'agency_owner' || input.role === 'agency_member') {
    if (input.agencySuspended) return false;
    if (!input.agencyVerified) return false;
    return input.agencyManaged === true || input.agencyTier === 'premium';
  }
  return false;
}

export function searchMatchesListing(
  search: { city?: string | null; category?: string | null; max_price?: number | null; currency?: string | null },
  listing: { city: string; category: string; base_price: number; currency: string }
): boolean {
  if (search.city && search.city !== listing.city) return false;
  if (search.category && search.category !== listing.category) return false;
  if (search.max_price != null && search.currency && search.currency === listing.currency && listing.base_price > search.max_price) {
    return false;
  }
  return true;
}

export function conversionRate(leads: number, views: number): number | null {
  if (views <= 0) return null;
  return Math.round((leads / views) * 1000) / 10;
}
