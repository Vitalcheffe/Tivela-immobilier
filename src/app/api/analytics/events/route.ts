import { NextResponse } from 'next/server';
import { z } from 'zod';
import { ANALYTICS_EVENTS, recordAnalyticsEvent, sessionHash } from '@/lib/analytics';
import { clientIp, rateLimitedDurable } from '@/lib/rate-limit';

export const runtime = 'nodejs';

const BodySchema = z.object({
  event: z.enum(ANALYTICS_EVENTS),
  listing_slug: z.string().trim().max(120).optional().nullable(),
  programme_slug: z.string().trim().max(120).optional().nullable(),
  path: z.string().trim().max(240).optional().nullable(),
  locale: z.enum(['fr', 'en', 'ar']).optional().nullable()
});

export async function POST(req: Request) {
  if (await rateLimitedDurable(`analytics:${clientIp(req)}`, 60, 10 * 60 * 1000)) {
    return NextResponse.json({ error: 'rate_limited' }, { status: 429 });
  }
  const parsed = BodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'invalid_body' }, { status: 400 });
  await recordAnalyticsEvent({
    event: parsed.data.event,
    listingSlug: parsed.data.listing_slug,
    programmeSlug: parsed.data.programme_slug,
    path: parsed.data.path,
    locale: parsed.data.locale,
    sessionHash: sessionHash({ ip: clientIp(req), ua: req.headers.get('user-agent') })
  });
  return NextResponse.json({ ok: true });
}
