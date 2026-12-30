import { NextResponse } from 'next/server';
import { z } from 'zod';
import { blendEstimate } from '@/lib/estimate-comps';
import { getMarketZoneBySlug, getSupabaseAdmin, toZoneMedian } from '@/lib/data';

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
  const row = await getMarketZoneBySlug(data.zone);
  if (!row || row.city !== data.city) {
    return NextResponse.json({ error: 'unknown_zone' }, { status: 404 });
  }

  try {
    const admin = getSupabaseAdmin();
    let listings: Array<{
      slug: string;
      city: string;
      neighborhood_slug: string | null;
      category: string;
      base_price: number;
      currency: string;
      surface_min: number;
      surface_max: number;
    }> = [];
    if (admin) {
      const { data: rows } = await admin
        .from('properties')
        .select('slug, city, neighborhood_slug, category, base_price, currency, surface_min, surface_max')
        .eq('is_demo', false)
        .eq('listing_state', 'published')
        .eq('city', data.city)
        .limit(80);
      listings = (rows ?? []) as typeof listings;
    }
    const estimate = blendEstimate(data, toZoneMedian(row), listings);
    return NextResponse.json(estimate);
  } catch (e) {
    console.error('[estimate]', e);
    return NextResponse.json({ error: 'estimate_failed' }, { status: 500 });
  }
}
