import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSupabaseAdmin } from '@/lib/data';
import { jsonError, readJsonBody, resolveActor } from '@/lib/rbac-auth';

export const runtime = 'nodejs';

const SlotSchema = z.object({
  startsAt: z.string().datetime(),
  endsAt: z.string().datetime(),
  timezone: z.string().max(60).optional()
});

export async function GET(req: Request) {
  const actor = await resolveActor(req);
  if (!actor) return jsonError('unauthorized', 401);
  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ ok: true, slots: [], bookings: [] });

  const slots = await admin
    .from('agent_availability')
    .select('id, starts_at, ends_at, timezone, active')
    .eq('user_id', actor.userId)
    .order('starts_at', { ascending: true })
    .limit(50);
  const bookings = await admin
    .from('visit_bookings')
    .select('id, listing_slug, starts_at, ends_at, visitor_name, status')
    .eq('agent_user_id', actor.userId)
    .order('starts_at', { ascending: true })
    .limit(50);

  return NextResponse.json({ ok: true, slots: slots.data ?? [], bookings: bookings.data ?? [] });
}

export async function POST(req: Request) {
  const actor = await resolveActor(req);
  if (!actor) return jsonError('unauthorized', 401);
  if (!['agent', 'agency_owner', 'agency_member', 'developer'].includes(actor.role)) {
    return jsonError('forbidden', 403);
  }
  const parsedBody = await readJsonBody(req);
  if (!parsedBody.ok) return parsedBody.response;
  const parsed = SlotSchema.safeParse(parsedBody.body);
  if (!parsed.success) return jsonError('invalid_body', 400);
  if (new Date(parsed.data.endsAt) <= new Date(parsed.data.startsAt)) return jsonError('invalid_body', 400);

  const admin = getSupabaseAdmin();
  if (!admin) return jsonError('store_unavailable', 503);
  const inserted = await admin
    .from('agent_availability')
    .insert({
      user_id: actor.userId,
      starts_at: parsed.data.startsAt,
      ends_at: parsed.data.endsAt,
      timezone: parsed.data.timezone || (actor.role === 'developer' ? 'Asia/Dubai' : 'Africa/Casablanca')
    })
    .select('id, starts_at, ends_at')
    .single();
  if (inserted.error) return jsonError('server_error', 500);
  return NextResponse.json({ ok: true, slot: inserted.data });
}
