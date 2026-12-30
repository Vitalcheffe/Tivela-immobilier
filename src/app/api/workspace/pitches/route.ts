import { NextResponse } from 'next/server';
import { z } from 'zod';
import { jsonError, readJsonBody, resolveActor } from '@/lib/rbac-auth';
import { canReviewPitch, canSubmitPitch, PITCH_STATUSES } from '@/lib/rbac';
import { getSupabaseAdmin } from '@/lib/data';
import {
  createLeadUnlock,
  createPitch,
  getPitch,
  isLiveStore,
  listPitchesForActor,
  presentPitch,
  updatePitchStatus
} from '@/lib/rbac-store';

export const runtime = 'nodejs';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const CreateSchema = z.object({
  listing_id: z.string().min(1).max(120),
  seller_id: z.string().min(1).max(80),
  agency_id: z.string().uuid().optional().nullable(),
  commission_pct: z.number().min(0).max(15),
  exclusivity_days: z.number().int().min(0).max(365).default(90),
  pitch_message: z.string().min(8).max(4000),
  marketing_plan_json: z.record(z.unknown()).optional()
});

const PatchSchema = z.object({
  id: z.string().min(1).max(80),
  status: z.enum(['shortlisted', 'accepted', 'rejected'])
});

export async function GET(req: Request) {
  try {
    const actor = await resolveActor(req);
    if (!actor) return jsonError('unauthorized', 401);

    const allowed =
      actor.role === 'admin' ||
      actor.role === 'seller' ||
      actor.role === 'agent' ||
      actor.role === 'agency_owner' ||
      actor.role === 'agency_member';
    if (!allowed) return jsonError('forbidden', 403);

    const listingId = new URL(req.url).searchParams.get('listing_id');
    const pitches = await listPitchesForActor(actor, listingId);
    const presented = await Promise.all(pitches.map((p) => presentPitch(p, actor)));

    return NextResponse.json({
      ok: true,
      mode: actor.mode,
      pitches: presented
    });
  } catch {
    return jsonError('server_error', 500);
  }
}

export async function POST(req: Request) {
  try {
    const actor = await resolveActor(req);
    if (!actor) return jsonError('unauthorized', 401);
    if (!canSubmitPitch(actor.role)) return jsonError('forbidden', 403);

    const parsedBody = await readJsonBody(req);
    if (!parsedBody.ok) return parsedBody.response;
    const parsed = CreateSchema.safeParse(parsedBody.body);
    if (!parsed.success) return jsonError('invalid_body', 400);

    if (parsed.data.seller_id === actor.userId) return jsonError('cannot_pitch_own_listing', 400);

    // Validation serveur (mode live uniquement) : le vendeur doit exister dans
    // seller_mandates (owner_ref) ; si listing_id est un UUID de mandat, il doit
    // exister et appartenir à ce vendeur. Aucun pitch sur un objet inexistant.
    if (isLiveStore()) {
      const admin = getSupabaseAdmin();
      if (admin) {
        const { data: sellerMandates } = await admin
          .from('seller_mandates')
          .select('id, owner_ref')
          .eq('owner_ref', parsed.data.seller_id)
          .limit(1);
        if (!sellerMandates || sellerMandates.length === 0) {
          return jsonError('seller_mandate_not_found', 404);
        }
        if (UUID_RE.test(parsed.data.listing_id)) {
          const { data: mandate } = await admin
            .from('seller_mandates')
            .select('id, owner_ref')
            .eq('id', parsed.data.listing_id)
            .maybeSingle();
          if (!mandate) return jsonError('listing_not_found', 404);
          if (String((mandate as { owner_ref: string }).owner_ref) !== parsed.data.seller_id) {
            return jsonError('seller_mandate_mismatch', 409);
          }
        }
      }
    }

    const agencyId =
      actor.role === 'agency_owner' || actor.role === 'agency_member'
        ? actor.agencyId ?? parsed.data.agency_id ?? null
        : parsed.data.agency_id ?? null;

    const result = await createPitch({
      listing_id: parsed.data.listing_id,
      seller_id: parsed.data.seller_id,
      pitcher_user_id: actor.userId,
      agency_id: agencyId,
      commission_pct: parsed.data.commission_pct,
      exclusivity_days: parsed.data.exclusivity_days,
      pitch_message: parsed.data.pitch_message,
      marketing_plan_json: parsed.data.marketing_plan_json ?? {}
    });

    if (result.error === 'pitch_exists') return jsonError('pitch_exists', 409);
    if (result.error || !result.pitch) return jsonError('pitch_failed', 500);

    const presented = await presentPitch(result.pitch, actor);
    return NextResponse.json({ ok: true, mode: actor.mode, pitch: presented }, { status: 201 });
  } catch {
    return jsonError('server_error', 500);
  }
}

export async function PATCH(req: Request) {
  try {
    const actor = await resolveActor(req);
    if (!actor) return jsonError('unauthorized', 401);
    if (!canReviewPitch(actor.role) && actor.role !== 'admin') return jsonError('forbidden', 403);

    const parsedBody = await readJsonBody(req);
    if (!parsedBody.ok) return parsedBody.response;
    const parsed = PatchSchema.safeParse(parsedBody.body);
    if (!parsed.success) return jsonError('invalid_body', 400);
    if (!PITCH_STATUSES.includes(parsed.data.status)) return jsonError('invalid_body', 400);

    const existing = await getPitch(parsed.data.id);
    if (!existing) return jsonError('not_found', 404);
    if (actor.role !== 'admin' && existing.seller_id !== actor.userId) {
      return jsonError('forbidden', 403);
    }

    const result = await updatePitchStatus(parsed.data.id, parsed.data.status);
    if (result.error === 'not_found') return jsonError('not_found', 404);
    if (result.error || !result.pitch) return jsonError('update_failed', 500);

    let unlock = null;
    if (parsed.data.status === 'accepted') {
      unlock = await createLeadUnlock({
        listing_id: result.pitch.listing_id,
        seller_id: result.pitch.seller_id,
        requester_user_id: result.pitch.pitcher_user_id,
        agency_id: result.pitch.agency_id,
        unlock_reason: 'mandate_accepted'
      });
    }

    const presented = await presentPitch(result.pitch, actor);
    return NextResponse.json({
      ok: true,
      mode: actor.mode,
      pitch: presented,
      contact_unlocked: Boolean(unlock)
    });
  } catch {
    return jsonError('server_error', 500);
  }
}
