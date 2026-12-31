import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getProperties } from '@/lib/data';
import { getSupabaseAdmin } from '@/lib/data';
import { resolveActor } from '@/lib/rbac-auth';
import { rankRecommendations } from '@/features/recommendations/rank';
import { clientIp, rateLimitedDurable } from '@/lib/rate-limit';
import { sessionHash } from '@/lib/analytics';

export const runtime = 'nodejs';

const BodySchema = z.object({
  favorites: z.array(z.string().max(120)).max(40).default([]),
  viewed: z.array(z.string().max(120)).max(40).default([]),
  query: z.string().max(180).optional(),
  city: z.string().max(40).optional()
});

export async function POST(req: Request) {
  if (await rateLimitedDurable(`reco:${clientIp(req)}`, 30, 10 * 60 * 1000)) {
    return NextResponse.json({ error: 'rate_limited' }, { status: 429 });
  }
  const parsed = BodySchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: 'invalid_body' }, { status: 400 });

  const actor = await resolveActor(req);
  const admin = getSupabaseAdmin();
  let favorites = parsed.data.favorites;
  if (actor && admin) {
    const stored = await admin.from('listing_favorites').select('listing_slug').eq('user_id', actor.userId);
    favorites = [...new Set([...favorites, ...(stored.data ?? []).map((row) => String(row.listing_slug))])];
  }

  const listings = (await getProperties()).map((item) => ({
    slug: item.slug,
    city: item.city,
    category: item.category,
    base_price: item.base_price,
    currency: item.currency,
    title_fr: item.title_fr,
    title_en: item.title_en,
    title_ar: item.title_ar
  }));

  const ranked = rankRecommendations(listings, {
    favorites,
    viewed: parsed.data.viewed,
    city: parsed.data.city ?? null
  });

  const sessionKey = sessionHash({ ip: clientIp(req), ua: req.headers.get('user-agent') });
  if (admin) {
    await admin.from('visitor_signals').upsert({
      session_key: sessionKey,
      favorite_slugs: favorites,
      viewed_slugs: parsed.data.viewed,
      last_query: parsed.data.query ?? null,
      city: parsed.data.city ?? null,
      updated_at: new Date().toISOString()
    });
  }

  const picked = ranked
    .map((row) => listings.find((item) => item.slug === row.slug))
    .filter(Boolean);

  return NextResponse.json({ ok: true, listings: picked });
}
