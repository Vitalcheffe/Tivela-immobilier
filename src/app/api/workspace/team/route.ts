import { NextResponse } from 'next/server';
import { z } from 'zod';
import { jsonError, readJsonBody, resolveActor } from '@/lib/rbac-auth';
import { canManageTeam, hasPermission, SEAT_ROLES, SEAT_STATUSES } from '@/lib/rbac';
import {
  getAgencyForActor,
  inviteSeat,
  listSeats,
  publicSeat,
  revokeSeat,
  updateSeat
} from '@/lib/rbac-store';
import { getSupabaseAdmin } from '@/lib/data';
import { computeAgentStats } from '@/lib/agent-stats';

export const runtime = 'nodejs';

const InviteSchema = z.object({
  email: z.string().email().max(160),
  seat_role: z.enum(SEAT_ROLES).default('agent'),
  agency_id: z.string().uuid().optional()
});

const PatchSchema = z.object({
  id: z.string().min(1).max(80),
  seat_role: z.enum(SEAT_ROLES).optional(),
  status: z.enum(SEAT_STATUSES).optional(),
  agency_id: z.string().uuid().optional()
}).refine((v) => Boolean(v.seat_role || v.status), { message: 'empty_patch' });

const DeleteSchema = z.object({
  id: z.string().min(1).max(80),
  agency_id: z.string().uuid().optional()
});

async function resolveAgency(req: Request, actorAgencyId: string | null, override?: string) {
  const actor = await resolveActor(req);
  if (!actor) return { error: jsonError('unauthorized', 401) as NextResponse };
  const agency = await getAgencyForActor({
    ...actor,
    agencyId: override ?? actorAgencyId ?? actor.agencyId
  });
  if (!agency) return { error: NextResponse.json({ error: 'agency_not_found' }, { status: 404 }) };
  if (actor.role !== 'admin' && actor.agencyId && actor.agencyId !== agency.id && agency.owner_id !== actor.userId) {
    return { error: NextResponse.json({ error: 'forbidden' }, { status: 403 }) };
  }
  return { actor, agency };
}

export async function GET(req: Request) {
  try {
    const actor = await resolveActor(req);
    if (!actor) return jsonError('unauthorized', 401);
    if (!hasPermission(actor.role, 'team.view') && actor.role !== 'admin') {
      return jsonError('forbidden', 403);
    }

    const url = new URL(req.url);
    const agencyId = url.searchParams.get('agency_id') ?? undefined;
    const resolved = await resolveAgency(req, actor.agencyId, agencyId);
    if ('error' in resolved && resolved.error) return resolved.error;

    const { agency } = resolved as { actor: typeof actor; agency: NonNullable<Awaited<ReturnType<typeof getAgencyForActor>>> };
    const seats = await listSeats(agency.id);
    const includeToken = canManageTeam(actor.role);

    // Statistiques réelles par agent (charge, réactivité, conversion) sur les
    // leads de l'agence. Sans base : pas de stats, jamais de chiffres inventés.
    const admin = getSupabaseAdmin();
    let statsByUser = new Map<string, ReturnType<typeof computeAgentStats> extends Map<string, infer V> ? V : never>();
    if (admin && actor.mode === 'live') {
      const { data: agencyLeads } = await admin
        .from('leads')
        .select('assigned_user_id, status, created_at, first_touched_at')
        .eq('assigned_agency_id', agency.id)
        .limit(500);
      statsByUser = computeAgentStats((agencyLeads ?? []) as never);
    }

    return NextResponse.json({
      ok: true,
      mode: actor.mode,
      agency: {
        id: agency.id,
        name: agency.name,
        slug: agency.slug,
        city: agency.city,
        country: agency.country,
        plan_tier: agency.plan_tier,
        max_seats: agency.max_seats,
        verified: agency.verified
      },
      seats: seats.map((s) => ({
        ...publicSeat(s, includeToken),
        stats: s.user_id ? statsByUser.get(s.user_id) ?? null : null
      })),
      occupied: seats.filter((s) => s.status === 'invited' || s.status === 'active').length
    });
  } catch {
    return jsonError('server_error', 500);
  }
}

export async function POST(req: Request) {
  try {
    const actor = await resolveActor(req);
    if (!actor) return jsonError('unauthorized', 401);
    if (!canManageTeam(actor.role)) return jsonError('forbidden', 403);

    const parsedBody = await readJsonBody(req);
    if (!parsedBody.ok) return parsedBody.response;
    const parsed = InviteSchema.safeParse(parsedBody.body);
    if (!parsed.success) return jsonError('invalid_body', 400);

    const resolved = await resolveAgency(req, actor.agencyId, parsed.data.agency_id);
    if ('error' in resolved && resolved.error) return resolved.error;
    const { agency } = resolved as { agency: NonNullable<Awaited<ReturnType<typeof getAgencyForActor>>> };

    if (actor.role !== 'admin' && agency.owner_id !== actor.userId && actor.role !== 'agency_owner') {
      return jsonError('forbidden', 403);
    }

    const result = await inviteSeat({
      agency,
      email: parsed.data.email,
      seat_role: parsed.data.seat_role,
      invited_by: actor.userId
    });
    if (result.error === 'max_seats_reached') return jsonError('max_seats_reached', 409);
    if (result.error === 'seat_exists') return jsonError('seat_exists', 409);
    if (result.error || !result.seat) return jsonError('invite_failed', 500);

    return NextResponse.json({ ok: true, mode: actor.mode, seat: result.seat }, { status: 201 });
  } catch {
    return jsonError('server_error', 500);
  }
}

export async function PATCH(req: Request) {
  try {
    const actor = await resolveActor(req);
    if (!actor) return jsonError('unauthorized', 401);
    if (!canManageTeam(actor.role)) return jsonError('forbidden', 403);

    const parsedBody = await readJsonBody(req);
    if (!parsedBody.ok) return parsedBody.response;
    const parsed = PatchSchema.safeParse(parsedBody.body);
    if (!parsed.success) return jsonError('invalid_body', 400);

    const resolved = await resolveAgency(req, actor.agencyId, parsed.data.agency_id);
    if ('error' in resolved && resolved.error) return resolved.error;
    const { agency } = resolved as { agency: NonNullable<Awaited<ReturnType<typeof getAgencyForActor>>> };

    const result = await updateSeat({
      agencyId: agency.id,
      seatId: parsed.data.id,
      seat_role: parsed.data.seat_role,
      status: parsed.data.status
    });
    if (result.error === 'not_found') return jsonError('not_found', 404);
    if (result.error === 'cannot_demote_owner') return jsonError('cannot_demote_owner', 409);
    if (result.error || !result.seat) return jsonError('update_failed', 500);

    return NextResponse.json({ ok: true, mode: actor.mode, seat: publicSeat(result.seat, true) });
  } catch {
    return jsonError('server_error', 500);
  }
}

export async function DELETE(req: Request) {
  try {
    const actor = await resolveActor(req);
    if (!actor) return jsonError('unauthorized', 401);
    if (!canManageTeam(actor.role)) return jsonError('forbidden', 403);

    let payload: unknown;
    const url = new URL(req.url);
    const queryId = url.searchParams.get('id');
    if (queryId) {
      payload = { id: queryId, agency_id: url.searchParams.get('agency_id') ?? undefined };
    } else {
      const parsedBody = await readJsonBody(req);
      if (!parsedBody.ok) return parsedBody.response;
      payload = parsedBody.body;
    }

    const parsed = DeleteSchema.safeParse(payload);
    if (!parsed.success) return jsonError('invalid_body', 400);

    const resolved = await resolveAgency(req, actor.agencyId, parsed.data.agency_id);
    if ('error' in resolved && resolved.error) return resolved.error;
    const { agency } = resolved as { agency: NonNullable<Awaited<ReturnType<typeof getAgencyForActor>>> };

    const result = await revokeSeat(agency.id, parsed.data.id);
    if (result.error === 'not_found') return jsonError('not_found', 404);
    if (result.error === 'cannot_revoke_owner') return jsonError('cannot_revoke_owner', 409);
    if (result.error) return jsonError('revoke_failed', 500);

    return NextResponse.json({ ok: true, mode: actor.mode, revoked: parsed.data.id });
  } catch {
    return jsonError('server_error', 500);
  }
}
