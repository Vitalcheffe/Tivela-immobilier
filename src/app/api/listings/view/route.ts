import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/data';
import { recordAnalyticsEvent, sessionHash } from '@/lib/analytics';
import { clientIp } from '@/lib/rate-limit';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { slug?: string } | null;
  const slug = body?.slug?.trim();
  if (!slug || slug.length > 120) return NextResponse.json({ error: 'invalid_body' }, { status: 400 });
  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ ok: true });

  const { data } = await admin.from('properties').select('id, view_count, listing_state, is_demo').eq('slug', slug).maybeSingle();
  if (!data || data.is_demo || (data.listing_state && data.listing_state !== 'published')) {
    return NextResponse.json({ ok: true });
  }
  const next = Number(data.view_count ?? 0) + 1;
  const updated = await admin.from('properties').update({ view_count: next }).eq('id', data.id);
  if (updated.error) return NextResponse.json({ ok: true });
  await recordAnalyticsEvent({
    event: 'listing_view',
    listingSlug: slug,
    sessionHash: sessionHash({ ip: clientIp(req), ua: req.headers.get('user-agent') })
  });
  return NextResponse.json({ ok: true });
}
