import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSupabaseAdmin } from '@/lib/data';
import { jsonError, readJsonBody, resolveActor } from '@/lib/rbac-auth';
import { slugifyListing } from '@/lib/listing-workflow';
import { autoPublishFor, loadPublisherFlags, missingRelation } from '@/lib/supply-store';
import { notifyListingState } from '@/lib/supply-mail';
import { loadActorPlan, withinLimit } from '@/lib/billing';

export const runtime = 'nodejs';

const UnitSchema = z.object({
  label: z.string().trim().min(1).max(40),
  bedrooms: z.number().int().min(0).max(12),
  surface: z.number().positive().max(2000),
  price: z.number().positive()
});

const CreateSchema = z.object({
  title: z.string().trim().min(4).max(160),
  city: z.string().trim().min(2).max(80),
  country: z.enum(['MA', 'AE']),
  units: z.array(UnitSchema).min(1).max(400),
  payment_plan: z.array(z.object({ label: z.string().max(80), pct: z.number().min(0).max(100) })).max(12),
  milestones: z.array(z.object({ label: z.string().max(80), date: z.string().max(20) })).max(12),
  price_from: z.number().positive().optional(),
  delivery_quarter: z.string().max(20).optional(),
  submit: z.boolean().optional()
});

export async function GET(req: Request) {
  const actor = await resolveActor(req);
  if (!actor) return jsonError('unauthorized', 401);
  if (actor.role !== 'developer') return jsonError('forbidden', 403);
  const admin = getSupabaseAdmin();
  if (!admin) return jsonError('store_unavailable', 503);
  const { data, error } = await admin
    .from('developer_projects')
    .select('id, slug, title, city, country, units_total, units_available, publication_state, rejection_reason, payment_plan, milestones, units, gallery, brochure_path, view_count')
    .eq('developer_user_id', actor.userId)
    .order('created_at', { ascending: false });
  if (error) {
    if (missingRelation(error.message)) return NextResponse.json({ ok: true, pending_migration: true, programmes: [] });
    return jsonError('server_error', 500);
  }
  return NextResponse.json({ ok: true, programmes: data ?? [] });
}

export async function POST(req: Request) {
  const actor = await resolveActor(req);
  if (!actor) return jsonError('unauthorized', 401);
  if (actor.role !== 'developer') return jsonError('forbidden', 403);
  const parsedBody = await readJsonBody(req);
  if (!parsedBody.ok) return parsedBody.response;
  const parsed = CreateSchema.safeParse(parsedBody.body);
  if (!parsed.success) return jsonError('invalid_body', 400);

  const admin = getSupabaseAdmin();
  if (!admin) return jsonError('store_unavailable', 503);
  const plan = await loadActorPlan(actor.userId, actor.role, actor.agencyId);
  const counted = await admin
    .from('developer_projects')
    .select('id', { count: 'exact', head: true })
    .eq('developer_user_id', actor.userId)
    .eq('is_demo', false);
  if (!withinLimit(counted.count ?? 0, plan.limits.programmeLimit)) {
    return NextResponse.json(
      {
        error: 'programme_limit_reached',
        currentCount: counted.count ?? 0,
        limit: plan.limits.programmeLimit
      },
      { status: 409 }
    );
  }
  const slug = `${slugifyListing(parsed.data.title)}-${Date.now().toString(36)}`;
  const unitsTotal = parsed.data.units.length;
  const price = parsed.data.price_from ?? Math.min(...parsed.data.units.map((unit) => unit.price));

  const { data, error } = await admin
    .from('developer_projects')
    .insert({
      developer_user_id: actor.userId,
      title: parsed.data.title,
      slug,
      city: parsed.data.city,
      country: parsed.data.country,
      units_total: unitsTotal,
      units_available: unitsTotal,
      price_from_mad: parsed.data.country === 'MA' ? price : null,
      price_from_aed: parsed.data.country === 'AE' ? price : null,
      delivery_quarter: parsed.data.delivery_quarter ?? null,
      status: 'draft',
      is_demo: false,
      publication_state: 'draft',
      payment_plan: parsed.data.payment_plan,
      milestones: parsed.data.milestones,
      units: parsed.data.units,
      gallery: []
    })
    .select('id, slug, publication_state')
    .single();
  if (error) {
    if (missingRelation(error.message)) return jsonError('migration_required', 503);
    console.error('[programmes] insert', error);
    return jsonError('server_error', 500);
  }

  if (!parsed.data.submit) return NextResponse.json({ ok: true, programme: data });

  const flags = await loadPublisherFlags(admin, actor.userId, null);
  if (autoPublishFor('developer', flags.profile, null)) {
    await admin
      .from('developer_projects')
      .update({ publication_state: 'published', status: 'launching', published_at: new Date().toISOString() })
      .eq('id', data.id);
    await notifyListingState({ to: flags.profile?.email ?? actor.email, title: parsed.data.title, state: 'published' });
    return NextResponse.json({ ok: true, programme: { ...data, publication_state: 'published' } });
  }

  await admin
    .from('developer_projects')
    .update({ publication_state: 'submitted', submitted_at: new Date().toISOString() })
    .eq('id', data.id);
  await notifyListingState({ to: flags.profile?.email ?? actor.email, title: parsed.data.title, state: 'submitted' });
  return NextResponse.json({ ok: true, programme: { ...data, publication_state: 'submitted' } });
}
