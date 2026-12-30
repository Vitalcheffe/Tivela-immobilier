import { NextResponse } from 'next/server';
import { jsonError, resolveActor } from '@/lib/rbac-auth';
import { listPitchesForActor } from '@/lib/rbac-store';
import { getSupabaseAdmin } from '@/lib/data';

export const runtime = 'nodejs';

/**
 * Signaux acheteurs réels du vendeur connecté : leads dont
 * interest_property correspond à un listing pitché pour ce vendeur.
 * Aucune donnée de démo — table vide ou sans correspondance → [].
 */
export async function GET(req: Request) {
  try {
    const actor = await resolveActor(req);
    if (!actor) return jsonError('unauthorized', 401);
    if (actor.role !== 'seller' && actor.role !== 'admin') return jsonError('forbidden', 403);

    const pitches = await listPitchesForActor(actor, null);
    const listingIds = Array.from(
      new Set(pitches.map((pitch) => pitch.listing_id).filter((value): value is string => Boolean(value)))
    );
    if (listingIds.length === 0) {
      return NextResponse.json({ ok: true, mode: actor.mode, signals: [] });
    }

    const admin = getSupabaseAdmin();
    if (!admin) return NextResponse.json({ ok: true, mode: actor.mode, signals: [] });

    const { data, error } = await admin
      .from('leads')
      .select('id, created_at, name, interest, interest_property, source, status')
      .in('interest_property', listingIds)
      .order('created_at', { ascending: false })
      .limit(50);

    if (error || !data) return NextResponse.json({ ok: true, mode: actor.mode, signals: [] });
    return NextResponse.json({ ok: true, mode: actor.mode, signals: data });
  } catch {
    return jsonError('server_error', 500);
  }
}
