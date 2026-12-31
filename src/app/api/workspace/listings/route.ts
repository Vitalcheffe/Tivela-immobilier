import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSupabaseAdmin } from '@/lib/data';
import { jsonError, readJsonBody, resolveActor } from '@/lib/rbac-auth';
import { canManageSupply } from '@/lib/listing-workflow';
import { missingRelation, uniquePropertySlug } from '@/lib/supply-store';
import { loadActorPlan, withinLimit } from '@/lib/billing';

export const runtime = 'nodejs';

const CreateSchema = z.object({
  title: z.string().trim().min(4).max(160),
  description: z.string().trim().min(20).max(4000),
  city: z.enum(['casablanca', 'marrakech', 'rabat', 'tanger', 'agadir', 'dubai']),
  category: z.enum(['villa', 'penthouse', 'terrain', 'off_plan']),
  price: z.number().positive().max(1_000_000_000),
  currency: z.enum(['MAD', 'AED']),
  surface: z.number().int().positive().max(20000),
  bedrooms: z.number().int().min(0).max(20).optional()
});

export async function GET(req: Request) {
  const actor = await resolveActor(req);
  if (!actor) return jsonError('unauthorized', 401);
  if (!canManageSupply(actor.role)) return jsonError('forbidden', 403);
  const admin = getSupabaseAdmin();
  if (!admin) return jsonError('store_unavailable', 503);

  let query = admin
    .from('properties')
    .select('id, slug, title_fr, description_fr, city, category, base_price, currency, surface_min, bedrooms_min, listing_state, rejection_reason, gallery, view_count, updated_at')
    .order('updated_at', { ascending: false })
    .limit(100);
  if (actor.agencyId) query = query.or(`owner_user_id.eq.${actor.userId},agency_id.eq.${actor.agencyId}`);
  else query = query.eq('owner_user_id', actor.userId);

  const { data, error } = await query;
  if (error) {
    if (missingRelation(error.message)) return NextResponse.json({ ok: true, pending_migration: true, listings: [] });
    return jsonError('server_error', 500);
  }
  return NextResponse.json({ ok: true, listings: data ?? [] });
}

export async function POST(req: Request) {
  const actor = await resolveActor(req);
  if (!actor) return jsonError('unauthorized', 401);
  if (!canManageSupply(actor.role)) return jsonError('forbidden', 403);
  const parsedBody = await readJsonBody(req);
  if (!parsedBody.ok) return parsedBody.response;
  const parsed = CreateSchema.safeParse(parsedBody.body);
  if (!parsed.success) return jsonError('invalid_body', 400);

  const admin = getSupabaseAdmin();
  if (!admin) return jsonError('store_unavailable', 503);
  const plan = await loadActorPlan(actor.userId, actor.role, actor.agencyId);
  let countQuery = admin.from('properties').select('id', { count: 'exact', head: true }).eq('is_demo', false);
  if (actor.agencyId) countQuery = countQuery.or(`owner_user_id.eq.${actor.userId},agency_id.eq.${actor.agencyId}`);
  else countQuery = countQuery.eq('owner_user_id', actor.userId);
  const counted = await countQuery;
  if (!withinLimit(counted.count ?? 0, plan.limits.listingLimit)) {
    // Le refus porte le contexte du plafond : le client peut afficher la
    // valeur produite (annonces actives, vues, leads) avant de proposer l'offre.
    return NextResponse.json(
      {
        error: 'listing_limit_reached',
        currentCount: counted.count ?? 0,
        limit: plan.limits.listingLimit
      },
      { status: 409 }
    );
  }
  const slug = await uniquePropertySlug(admin, parsed.data.title);
  const id = `lst-${slug}`.slice(0, 80);
  const status = parsed.data.category === 'off_plan' ? 'off_plan' : 'ready';

  const { data, error } = await admin
    .from('properties')
    .insert({
      id,
      slug,
      category: parsed.data.category,
      status,
      title_fr: parsed.data.title,
      title_en: parsed.data.title,
      title_ar: parsed.data.title,
      description_fr: parsed.data.description,
      description_en: parsed.data.description,
      description_ar: parsed.data.description,
      city: parsed.data.city,
      base_price: parsed.data.price,
      currency: parsed.data.currency,
      surface_min: parsed.data.surface,
      surface_max: parsed.data.surface,
      bedrooms_min: parsed.data.bedrooms ?? null,
      bedrooms_max: parsed.data.bedrooms ?? null,
      delivery: 'immediate',
      estimated_yield: 0,
      payment_plan: [],
      gallery: [],
      is_demo: false,
      listing_state: 'draft',
      owner_user_id: actor.userId,
      agency_id: actor.agencyId
    })
    .select('id, slug, listing_state')
    .single();

  if (error) {
    if (missingRelation(error.message)) return jsonError('migration_required', 503);
    console.error('[listings] insert', error);
    return jsonError('server_error', 500);
  }
  return NextResponse.json({ ok: true, listing: data });
}
