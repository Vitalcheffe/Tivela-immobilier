import { NextResponse } from 'next/server';
import { z } from 'zod';
import { computeSmartEstimate } from '@/lib/smart-estimate';
import { getMarketZoneBySlug, toZoneMedian } from '@/lib/data';

export const runtime = 'nodejs';

const BodySchema = z
  .object({
    city: z.string().min(2).max(40),
    zone: z.string().min(2).max(60),
    propertyType: z.enum(['apartment', 'villa', 'penthouse', 'terrain']),
    surfaceSqm: z.number().min(15).max(8000),
    condition: z.enum(['to_refresh', 'good', 'renovated', 'new']).optional(),
    floor: z.number().int().min(0).max(80).optional(),
    amenities: z
      .object({
        pool: z.boolean().optional(),
        terrace: z.boolean().optional(),
        garden: z.boolean().optional()
      })
      .optional(),
    askingPrice: z.number().positive().max(1_000_000_000).optional(),
    askingCurrency: z.enum(['MAD', 'AED', 'EUR', 'USD']).optional(),
    locale: z.enum(['fr', 'en', 'ar']).optional(),
    displayCurrency: z.enum(['MAD', 'AED', 'EUR', 'USD']).optional()
  })
  .strict();

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }

  const parsed = BodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'invalid_body', details: parsed.error.flatten() }, { status: 400 });
  }

  const data = parsed.data;
  const zoneRow = await getMarketZoneBySlug(data.zone);
  if (!zoneRow || zoneRow.city !== data.city) {
    return NextResponse.json({ error: 'unknown_zone' }, { status: 404 });
  }

  try {
    const estimate = computeSmartEstimate({ ...data, zoneMedian: toZoneMedian(zoneRow) });
    return NextResponse.json(estimate);
  } catch (e) {
    console.error('[estimate]', e);
    return NextResponse.json({ error: 'estimate_failed' }, { status: 500 });
  }
}
