import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSupabaseAdmin } from '@/lib/data';
import { jsonError, readJsonBody, resolveActor } from '@/lib/rbac-auth';
import { canManageSupply } from '@/lib/listing-workflow';
import { autoPublishFor, loadPublisherFlags, missingRelation, ownsListing, publishProperty } from '@/lib/supply-store';
import { notifyListingState } from '@/lib/supply-mail';

export const runtime = 'nodejs';

const PatchSchema = z.object({
  title: z.string().trim().min(4).max(160).optional(),
  description: z.string().trim().min(20).max(4000).optional(),
  price: z.number().positive().max(1_000_000_000).optional(),
  surface: z.number().int().positive().max(20000).optional(),
  submit: z.boolean().optional()
});

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const actor = await resolveActor(req);
  if (!actor) return jsonError('unauthorized', 401);
  if (!canManageSupply(actor.role)) return jsonError('forbidden', 403);
  const { id } = await params;
  const parsedBody = await readJsonBody(req);
  if (!parsedBody.ok) return parsedBody.response;
  const parsed = PatchSchema.safeParse(parsedBody.body);
  if (!parsed.success) return jsonError('invalid_body', 400);

  const admin = getSupabaseAdmin();
  if (!admin) return jsonError('store_unavailable', 503);
  const { data: row, error } = await admin
    .from('properties')
    .select('id, title_fr, owner_user_id, agency_id, listing_state')
    .eq('id', id)
    .maybeSingle();
  if (error && missingRelation(error.message)) return jsonError('migration_required', 503);
  if (!row) return jsonError('not_found', 404);
  if (!ownsListing(row, actor)) return jsonError('forbidden', 403);
  if (row.listing_state === 'published' && parsed.data.submit) return jsonError('already_published', 409);

  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (parsed.data.title) {
    patch.title_fr = parsed.data.title;
    patch.title_en = parsed.data.title;
    patch.title_ar = parsed.data.title;
  }
  if (parsed.data.description) {
    patch.description_fr = parsed.data.description;
    patch.description_en = parsed.data.description;
    patch.description_ar = parsed.data.description;
  }
  if (parsed.data.price) patch.base_price = parsed.data.price;
  if (parsed.data.surface) {
    patch.surface_min = parsed.data.surface;
    patch.surface_max = parsed.data.surface;
  }

  if (Object.keys(patch).length > 1) {
    const updated = await admin.from('properties').update(patch).eq('id', id);
    if (updated.error) return jsonError('server_error', 500);
  }

  if (!parsed.data.submit) return NextResponse.json({ ok: true, listing_state: row.listing_state });

  const flags = await loadPublisherFlags(admin, actor.userId, actor.agencyId);
  if (autoPublishFor(actor.role, flags.profile, flags.agency)) {
    const published = await publishProperty(admin, id, flags.profile?.email ?? actor.email);
    if (!published) return jsonError('server_error', 500);
    return NextResponse.json({ ok: true, listing_state: 'published' });
  }

  const submitted = await admin
    .from('properties')
    .update({ listing_state: 'submitted', submitted_at: new Date().toISOString(), rejection_reason: null })
    .eq('id', id);
  if (submitted.error) return jsonError('server_error', 500);
  await notifyListingState({ to: flags.profile?.email ?? actor.email, title: row.title_fr, state: 'submitted' });
  return NextResponse.json({ ok: true, listing_state: 'submitted' });
}
