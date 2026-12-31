import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSupabaseAdmin } from '@/lib/data';
import { jsonError, readJsonBody, resolveActor } from '@/lib/rbac-auth';
import { recordAnalyticsEvent, sessionHash } from '@/lib/analytics';
import { clientIp } from '@/lib/rate-limit';

export const runtime = 'nodejs';

export async function GET(req: Request) {
  const actor = await resolveActor(req);
  if (!actor) return NextResponse.json({ ok: true, favorites: [] });
  const admin = getSupabaseAdmin();
  if (!admin) return jsonError('store_unavailable', 503);
  const { data, error } = await admin
    .from('listing_favorites')
    .select('listing_slug, created_at')
    .eq('user_id', actor.userId)
    .order('created_at', { ascending: false });
  if (error) {
    if (/listing_favorites|schema cache|does not exist/i.test(error.message)) {
      return NextResponse.json({ ok: true, pending_migration: true, favorites: [] });
    }
    return jsonError('server_error', 500);
  }
  return NextResponse.json({ ok: true, favorites: (data ?? []).map((row) => row.listing_slug) });
}

export async function POST(req: Request) {
  const actor = await resolveActor(req);
  if (!actor) return jsonError('unauthorized', 401);
  const parsedBody = await readJsonBody(req);
  if (!parsedBody.ok) return parsedBody.response;
  const parsed = z.object({ slug: z.string().trim().min(1).max(120) }).safeParse(parsedBody.body);
  if (!parsed.success) return jsonError('invalid_body', 400);
  const admin = getSupabaseAdmin();
  if (!admin) return jsonError('store_unavailable', 503);
  const { error } = await admin.from('listing_favorites').upsert({
    user_id: actor.userId,
    listing_slug: parsed.data.slug
  });
  if (error) return jsonError('server_error', 500);
  await recordAnalyticsEvent({
    event: 'favorite',
    listingSlug: parsed.data.slug,
    sessionHash: sessionHash({ ip: clientIp(req), ua: req.headers.get('user-agent') })
  });
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  const actor = await resolveActor(req);
  if (!actor) return jsonError('unauthorized', 401);
  const slug = new URL(req.url).searchParams.get('slug')?.trim();
  if (!slug) return jsonError('invalid_body', 400);
  const admin = getSupabaseAdmin();
  if (!admin) return jsonError('store_unavailable', 503);
  await admin.from('listing_favorites').delete().eq('user_id', actor.userId).eq('listing_slug', slug);
  return NextResponse.json({ ok: true });
}
