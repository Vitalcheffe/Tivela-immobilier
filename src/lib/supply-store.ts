import type { SupabaseClient } from '@supabase/supabase-js';
import { getSupabaseAdmin } from './data';
import { mayAutoPublish, slugifyListing, type ListingState } from './listing-workflow';
import { notifyListingState, notifySavedSearch } from './supply-mail';
import { searchMatchesListing } from './listing-workflow';

export function missingRelation(message: string | undefined): boolean {
  return Boolean(message && /listing_state|publication_state|saved_searches|schema cache|does not exist/i.test(message));
}

export async function loadPublisherFlags(admin: SupabaseClient, userId: string, agencyId: string | null) {
  const { data: profile } = await admin
    .from('user_profiles')
    .select('role, account_tier, managed, email')
    .eq('user_id', userId)
    .maybeSingle();
  let agency: { verified: boolean; suspended: boolean; account_tier: string; managed: boolean } | null = null;
  if (agencyId) {
    const { data } = await admin
      .from('agencies')
      .select('verified, suspended, account_tier, managed')
      .eq('id', agencyId)
      .maybeSingle();
    if (data) {
      agency = {
        verified: Boolean(data.verified),
        suspended: Boolean(data.suspended),
        account_tier: String(data.account_tier ?? 'basic'),
        managed: Boolean(data.managed)
      };
    }
  }
  return { profile, agency };
}

export function autoPublishFor(
  role: string,
  profile: { account_tier?: string | null; managed?: boolean | null } | null,
  agency: { verified: boolean; suspended: boolean; account_tier: string; managed: boolean } | null
): boolean {
  return mayAutoPublish({
    role,
    accountTier: profile?.account_tier,
    managed: profile?.managed,
    agencyVerified: agency?.verified,
    agencySuspended: agency?.suspended,
    agencyTier: agency?.account_tier,
    agencyManaged: agency?.managed
  });
}

export async function uniquePropertySlug(admin: SupabaseClient, title: string): Promise<string> {
  const root = slugifyListing(title);
  for (let i = 0; i < 8; i += 1) {
    const slug = i === 0 ? root : `${root}-${i + 1}`;
    const { data } = await admin.from('properties').select('id').eq('slug', slug).maybeSingle();
    if (!data) return slug;
  }
  return `${root}-${Date.now().toString(36)}`;
}

export async function alertMatchingSearches(listing: {
  title_fr: string;
  slug: string;
  city: string;
  category: string;
  base_price: number;
  currency: string;
}): Promise<void> {
  const admin = getSupabaseAdmin();
  if (!admin) return;
  const { data, error } = await admin.from('saved_searches').select('email, city, category, max_price, currency').eq('active', true);
  if (error || !data) return;
  for (const search of data) {
    if (!search.email) continue;
    if (!searchMatchesListing(search, listing)) continue;
    await notifySavedSearch({ to: search.email, title: listing.title_fr, slug: listing.slug });
  }
}

export async function publishProperty(admin: SupabaseClient, id: string, email?: string | null): Promise<boolean> {
  const now = new Date().toISOString();
  const { data, error } = await admin
    .from('properties')
    .update({ listing_state: 'published', published_at: now, rejection_reason: null, is_demo: false })
    .eq('id', id)
    .select('title_fr, slug, city, category, base_price, currency')
    .maybeSingle();
  if (error || !data) return false;
  await notifyListingState({ to: email, title: data.title_fr, state: 'published' });
  await alertMatchingSearches({
    title_fr: data.title_fr,
    slug: data.slug,
    city: data.city,
    category: data.category,
    base_price: Number(data.base_price),
    currency: data.currency
  });
  return true;
}

export function ownsListing(
  row: { owner_user_id?: string | null; agency_id?: string | null },
  actor: { userId: string; agencyId: string | null }
): boolean {
  if (row.owner_user_id && row.owner_user_id === actor.userId) return true;
  if (row.agency_id && actor.agencyId && row.agency_id === actor.agencyId) return true;
  return false;
}

export type { ListingState };
