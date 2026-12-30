import { NextResponse } from 'next/server';
import { jsonError, resolveActor } from '@/lib/rbac-auth';
import { getSupabaseAdmin } from '@/lib/data';
import { isLiveStore } from '@/lib/rbac-store';

export const runtime = 'nodejs';

/**
 * Mandats vendeurs réels (seller_mandates).
 * - rôle agent / agence : mandats ouverts du marketplace (status = 'open')
 * - rôle vendeur : ses propres mandats (tous statuts)
 * - mode mémoire : liste vide (le store démarre sans aucune ligne fabriquée)
 * pitches_in = nombre réel de mandate_pitches sur ce mandat (listing_id = id).
 * verified = le propriétaire possède un profil user_profiles réel.
 */
export async function GET(req: Request) {
  try {
    const actor = await resolveActor(req);
    if (!actor) return jsonError('unauthorized', 401);

    const allowed =
      actor.role === 'admin' ||
      actor.role === 'agency_owner' ||
      actor.role === 'agency_member' ||
      actor.role === 'agent' ||
      actor.role === 'seller';
    if (!allowed) return jsonError('forbidden', 403);

    if (!isLiveStore()) {
      return NextResponse.json({ ok: true, mode: actor.mode, mandates: [] });
    }

    const admin = getSupabaseAdmin();
    if (!admin) return NextResponse.json({ ok: true, mode: actor.mode, mandates: [] });

    let query = admin.from('seller_mandates').select('*').order('created_at', { ascending: false });
    if (actor.role === 'seller') {
      query = query.eq('owner_ref', actor.userId);
    } else {
      query = query.eq('status', 'open');
    }
    const { data, error } = await query.limit(200);
    if (error) return jsonError('server_error', 500);

    const rows = (data ?? []) as Array<Record<string, unknown>>;
    const ids = rows.map((row) => String(row.id));

    const pitchCounts = new Map<string, number>();
    if (ids.length) {
      const { data: pitchRows } = await admin
        .from('mandate_pitches')
        .select('listing_id')
        .in('listing_id', ids);
      for (const pitch of (pitchRows ?? []) as Array<{ listing_id: string }>) {
        pitchCounts.set(pitch.listing_id, (pitchCounts.get(pitch.listing_id) ?? 0) + 1);
      }
    }

    const ownerRefs = Array.from(new Set(rows.map((row) => String(row.owner_ref))));
    const verifiedOwners = new Set<string>();
    if (ownerRefs.length) {
      const { data: profiles } = await admin
        .from('user_profiles')
        .select('user_id')
        .in('user_id', ownerRefs);
      for (const profile of (profiles ?? []) as Array<{ user_id: string }>) {
        verifiedOwners.add(profile.user_id);
      }
    }

    const mandates = rows.map((row) => ({
      id: String(row.id ?? ''),
      owner_ref: String(row.owner_ref ?? ''),
      city: String(row.city ?? ''),
      property_type: String(row.property_type ?? ''),
      target_price: Number(row.target_price ?? 0),
      status: String(row.status ?? 'open'),
      created_at: String(row.created_at ?? ''),
      pitches_in: pitchCounts.get(String(row.id ?? '')) ?? 0,
      verified: verifiedOwners.has(String(row.owner_ref ?? ''))
    }));

    return NextResponse.json({ ok: true, mode: actor.mode, mandates });
  } catch {
    return jsonError('server_error', 500);
  }
}
