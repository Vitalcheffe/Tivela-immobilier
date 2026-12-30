import { createHash } from 'crypto';
import { getSupabaseAdmin } from './data';

export const ANALYTICS_EVENTS = [
  'listing_view',
  'whatsapp_click',
  'phone_click',
  'estimate_submit',
  'favorite',
  'compare'
] as const;

export type AnalyticsEventName = (typeof ANALYTICS_EVENTS)[number];

export function isAnalyticsEvent(value: unknown): value is AnalyticsEventName {
  return typeof value === 'string' && (ANALYTICS_EVENTS as readonly string[]).includes(value);
}

/** Empreinte courte, sans cookie tiers ni identifiant publicitaire. */
export function sessionHash(input: { ip?: string | null; ua?: string | null }): string {
  const raw = `${input.ip ?? ''}|${(input.ua ?? '').slice(0, 180)}|tivela`;
  return createHash('sha256').update(raw).digest('hex').slice(0, 24);
}

export async function recordAnalyticsEvent(input: {
  event: AnalyticsEventName;
  listingSlug?: string | null;
  programmeSlug?: string | null;
  path?: string | null;
  locale?: string | null;
  sessionHash?: string | null;
  meta?: Record<string, unknown>;
}): Promise<boolean> {
  const admin = getSupabaseAdmin();
  if (!admin) return false;
  const { error } = await admin.from('analytics_events').insert({
    event_name: input.event,
    listing_slug: input.listingSlug ?? null,
    programme_slug: input.programmeSlug ?? null,
    path: input.path ?? null,
    locale: input.locale ?? null,
    session_hash: input.sessionHash ?? null,
    meta: input.meta ?? {}
  });
  if (error) {
    if (/analytics_events|schema cache|does not exist/i.test(error.message)) return false;
    console.error('[analytics]', error.message);
    return false;
  }
  return true;
}
