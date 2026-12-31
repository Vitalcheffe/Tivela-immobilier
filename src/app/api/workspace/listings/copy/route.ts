import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSupabaseAdmin } from '@/lib/data';
import { jsonError, readJsonBody, resolveActor } from '@/lib/rbac-auth';
import { canManageSupply } from '@/lib/listing-workflow';
import { ownsListing } from '@/lib/supply-store';
import { generateListingCopy } from '@/features/listings-copy/generate';
import { clientIp, rateLimitedDurable } from '@/lib/rate-limit';

export const runtime = 'nodejs';

const GenerateSchema = z.object({
  propertyId: z.string().min(1).max(80).optional(),
  title: z.string().trim().min(4).max(160),
  description: z.string().trim().min(20).max(4000),
  city: z.string().min(2).max(40),
  category: z.string().min(2).max(40),
  price: z.number().positive(),
  currency: z.enum(['MAD', 'AED']),
  surface: z.number().int().positive(),
  bedrooms: z.number().int().min(0).max(20).optional()
});

const ReviewSchema = z.object({
  propertyId: z.string().min(1).max(80),
  title_fr: z.string().trim().min(4).max(160),
  title_en: z.string().trim().min(4).max(160),
  title_ar: z.string().trim().min(2).max(160),
  description_fr: z.string().trim().min(20).max(4000),
  description_en: z.string().trim().min(20).max(4000),
  description_ar: z.string().trim().min(10).max(4000)
});

export async function POST(req: Request) {
  const actor = await resolveActor(req);
  if (!actor) return jsonError('unauthorized', 401);
  if (!canManageSupply(actor.role) && actor.role !== 'developer') return jsonError('forbidden', 403);
  if (await rateLimitedDurable(`copy:${actor.userId}:${clientIp(req)}`, 10, 10 * 60 * 1000)) {
    return jsonError('rate_limited', 429);
  }
  const parsedBody = await readJsonBody(req);
  if (!parsedBody.ok) return parsedBody.response;
  const parsed = GenerateSchema.safeParse(parsedBody.body);
  if (!parsed.success) return jsonError('invalid_body', 400);

  const copy = await generateListingCopy(parsed.data);
  const admin = getSupabaseAdmin();
  if (admin && parsed.data.propertyId) {
    const { data: row } = await admin
      .from('properties')
      .select('id, owner_user_id, agency_id')
      .eq('id', parsed.data.propertyId)
      .maybeSingle();
    if (row && ownsListing(row, actor)) {
      await admin.from('listing_copy_drafts').insert(
        (['fr', 'en', 'ar'] as const).map((locale) => ({
          property_id: parsed.data.propertyId,
          locale,
          title: copy[`title_${locale}`],
          description: copy[`description_${locale}`],
          status: 'pending_review',
          engine: copy.engine,
          created_by: actor.userId
        }))
      );
    }
  }
  return NextResponse.json({ ok: true, copy });
}

export async function PATCH(req: Request) {
  const actor = await resolveActor(req);
  if (!actor) return jsonError('unauthorized', 401);
  if (!canManageSupply(actor.role) && actor.role !== 'developer') return jsonError('forbidden', 403);
  const parsedBody = await readJsonBody(req);
  if (!parsedBody.ok) return parsedBody.response;
  const parsed = ReviewSchema.safeParse(parsedBody.body);
  if (!parsed.success) return jsonError('invalid_body', 400);

  const admin = getSupabaseAdmin();
  if (!admin) return jsonError('store_unavailable', 503);
  const { data: row } = await admin
    .from('properties')
    .select('id, owner_user_id, agency_id')
    .eq('id', parsed.data.propertyId)
    .maybeSingle();
  if (!row) return jsonError('not_found', 404);
  if (!ownsListing(row, actor)) return jsonError('forbidden', 403);

  const updated = await admin
    .from('properties')
    .update({
      title_fr: parsed.data.title_fr,
      title_en: parsed.data.title_en,
      title_ar: parsed.data.title_ar,
      description_fr: parsed.data.description_fr,
      description_en: parsed.data.description_en,
      description_ar: parsed.data.description_ar,
      updated_at: new Date().toISOString()
    })
    .eq('id', parsed.data.propertyId);
  if (updated.error) return jsonError('server_error', 500);

  await admin
    .from('listing_copy_drafts')
    .update({ status: 'approved', reviewed_at: new Date().toISOString() })
    .eq('property_id', parsed.data.propertyId)
    .eq('status', 'pending_review');

  return NextResponse.json({ ok: true });
}
