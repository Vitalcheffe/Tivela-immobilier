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

  // Lieux réels des biens visités (titre + coordonnées) pour l'itinéraire du jour.
  const slugs = Array.from(
    new Set((bookings.data ?? []).map((row) => row.listing_slug).filter((slug): slug is string => Boolean(slug)))
  );
  const places = new Map<string, { title: string; city: string; lat: number | null; lng: number | null }>();
  if (slugs.length > 0) {
    const { data: properties } = await admin
      .from('properties')
      .select('slug, title_fr, title_en, city, lat, lng')
      .in('slug', slugs)
      .limit(50);
    for (const property of (properties ?? []) as {
      slug: string; title_fr: string | null; title_en: string | null; city: string | null; lat: number | null; lng: number | null;
    }[]) {
      places.set(property.slug, {
        title: property.title_fr || property.title_en || property.slug,
        city: property.city ?? '',
        lat: property.lat,
        lng: property.lng
      });
    }
  }

  const bookingsEnriched = (bookings.data ?? []).map((row) => ({
    ...row,
    listing: row.listing_slug ? places.get(row.listing_slug) ?? null : null
  }));

  return NextResponse.json({ ok: true, slots: slots.data ?? [], bookings: bookingsEnriched });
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
