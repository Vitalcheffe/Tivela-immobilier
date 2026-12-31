import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getMarketZones } from '@/lib/data';
import { interpretSearchQuery } from '@/lib/search/interpret';
import { searchToParams } from '@/lib/search/parse-query';
import { clientIp, rateLimitedDurable } from '@/lib/rate-limit';

export const runtime = 'nodejs';

const BodySchema = z.object({
  q: z.string().min(1).max(240)
});

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }
  const parsed = BodySchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'invalid_body' }, { status: 400 });
  if (await rateLimitedDurable(`search:${clientIp(req)}`, 20, 10 * 60 * 1000)) {
    return NextResponse.json({ error: 'rate_limited' }, { status: 429 });
  }

  const zones = (await getMarketZones()).map((zone) => ({
    slug: zone.slug,
    city: zone.city,
    country: zone.country === 'AE' ? ('AE' as const) : ('MA' as const),
    names: [zone.name_fr, zone.name_en, zone.name_ar, zone.slug]
  }));
  const interpreted = await interpretSearchQuery(parsed.data.q, zones);
  const params = searchToParams(interpreted);
  return NextResponse.json({
    engine: interpreted.engine,
    offPlan: Boolean(interpreted.offPlan),
    query: params.toString()
  });
}
