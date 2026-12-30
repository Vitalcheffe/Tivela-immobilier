import type { SupabaseClient } from '@supabase/supabase-js';
import { slugifyListing } from '@/lib/listing-workflow';
import { uniquePropertySlug } from '@/lib/supply-store';
import { CITY_GPS, normalizeCity } from './limits';
import type { NormalizedListing } from './import-validate';
import { rehostGallery } from './image-rehost';

export async function upsertImportedListing(
  admin: SupabaseClient,
  input: {
    listing: NormalizedListing;
    ownerUserId: string;
    agencyId: string | null;
    feedId?: string | null;
    source: 'import' | 'feed';
  }
): Promise<{ id: string; created: boolean }> {
  const city = normalizeCity(input.listing.city) ?? 'casablanca';
  const gps = CITY_GPS[city];
  let existing: { id: string; slug: string } | null = null;
  if (input.feedId && input.listing.reference) {
    const found = await admin
      .from('properties')
      .select('id, slug')
      .eq('feed_id', input.feedId)
      .eq('external_ref', input.listing.reference)
      .maybeSingle();
    existing = found.data;
  } else if (input.listing.reference) {
    const found = await admin
      .from('properties')
      .select('id, slug')
      .eq('owner_user_id', input.ownerUserId)
      .eq('external_ref', input.listing.reference)
      .maybeSingle();
    existing = found.data;
  }

  const slug = existing?.slug ?? (await uniquePropertySlug(admin, input.listing.title));
  const id = existing?.id ?? `lst-${slugifyListing(input.listing.title)}-${Date.now().toString(36)}`.slice(0, 80);
  const gallery = await rehostGallery(admin, input.ownerUserId, id, input.listing.images);
  const row = {
    id,
    slug,
    category: input.listing.category,
    status: input.listing.category === 'off_plan' ? 'off_plan' : 'ready',
    title_fr: input.listing.title,
    title_en: input.listing.title,
    title_ar: input.listing.title,
    description_fr: input.listing.description,
    description_en: input.listing.description,
    description_ar: input.listing.description,
    city,
    neighborhood_slug: null,
    base_price: input.listing.price,
    currency: input.listing.currency,
    surface_min: input.listing.surface,
    surface_max: input.listing.surface,
    bedrooms_min: input.listing.bedrooms,
    bedrooms_max: input.listing.bedrooms,
    bathrooms_min: input.listing.bathrooms,
    bathrooms_max: input.listing.bathrooms,
    listing_intent: input.listing.intent,
    delivery: 'immediate',
    estimated_yield: 0,
    payment_plan: [],
    gallery,
    lat: input.listing.lat ?? gps.lat,
    lng: input.listing.lng ?? gps.lng,
    address: input.listing.neighborhood,
    is_demo: false,
    listing_state: existing ? undefined : 'draft',
    owner_user_id: input.ownerUserId,
    agency_id: input.agencyId,
    external_ref: input.listing.reference,
    feed_id: input.feedId ?? null,
    source: input.source,
    unpublished_at: null
  };

  if (existing) {
    const patch = { ...row };
    delete patch.listing_state;
    const updated = await admin.from('properties').update(patch).eq('id', existing.id);
    if (updated.error) throw new Error(updated.error.message);
    return { id: existing.id, created: false };
  }

  const inserted = await admin.from('properties').insert({ ...row, listing_state: 'draft' });
  if (inserted.error) throw new Error(inserted.error.message);
  return { id, created: true };
}
