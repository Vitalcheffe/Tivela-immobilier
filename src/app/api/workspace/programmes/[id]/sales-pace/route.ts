import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/data';
import { jsonError, resolveActor } from '@/lib/rbac-auth';
import { missingRelation } from '@/lib/supply-store';
import { buildSalesPace, FUNNEL_WINDOW_DAYS } from '@/features/developer/sales-pace';

export const runtime = 'nodejs';

/* ------------------------------------------------------------------ */
/* Entonnoir ventes d'un programme promoteur (spec §5.1).              */
/* GET → vues 90 j, leads, visites, réservations, signatures,          */
/*       rythme hebdo et projection « soldé dans X mois ».             */
/* Compteurs réels uniquement ; toute table absente retombe à zéro.    */
/* ------------------------------------------------------------------ */

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id: projectId } = await params;
  const actor = await resolveActor(req);
  if (!actor) return jsonError('unauthorized', 401);
  if (actor.role !== 'developer') return jsonError('forbidden', 403);
  const admin = getSupabaseAdmin();
  if (!admin) return jsonError('store_unavailable', 503);

  const { data: owned, error } = await admin
    .from('developer_projects')
    .select('id, slug, developer_user_id')
    .eq('id', projectId)
    .maybeSingle();
  if (error && missingRelation(error.message)) return jsonError('migration_required', 503);
  if (!owned || owned.developer_user_id !== actor.userId) return jsonError('not_found', 404);

  const id = owned.id;
  const slug = owned.slug ?? '';
  const since = new Date(Date.now() - FUNNEL_WINDOW_DAYS * 24 * 3600 * 1000).toISOString();

  // Chaque compteur est indépendant : une table absente ne doit pas faire
  // échouer toute la réponse (dégradation gracieuse, dégradée à 0).
  // Le builder Postgrest est un thenable, pas une Promise complète.
  const safeCount = async (run: () => PromiseLike<{ count: number | null }>): Promise<number> => {
    try {
      const res = await run();
      return res.count ?? 0;
    } catch {
      return 0;
    }
  };

  const [views90d, leads, visits, reservations, reservations90d, lotsTotal, lotsSold] = await Promise.all([
    safeCount(() =>
      admin
        .from('analytics_events')
        .select('id', { count: 'exact', head: true })
        .eq('programme_slug', slug)
        .eq('event_name', 'listing_view')
        .gte('created_at', since)
    ),
    safeCount(() =>
      admin.from('leads').select('id', { count: 'exact', head: true }).eq('interest_property', slug)
    ),
    safeCount(() =>
      admin
        .from('visit_bookings')
        .select('id', { count: 'exact', head: true })
        .eq('programme_slug', slug)
        .neq('status', 'cancelled')
    ),
    safeCount(() =>
      admin
        .from('programme_reservations')
        .select('id', { count: 'exact', head: true })
        .eq('project_id', id)
        .in('status', ['requested', 'option_48h', 'confirmed'])
    ),
    safeCount(() =>
      admin
        .from('programme_reservations')
        .select('id', { count: 'exact', head: true })
        .eq('project_id', id)
        .in('status', ['requested', 'option_48h', 'confirmed'])
        .gte('created_at', since)
    ),
    safeCount(() => admin.from('programme_lots').select('id', { count: 'exact', head: true }).eq('project_id', id)),
    safeCount(() =>
      admin
        .from('programme_lots')
        .select('id', { count: 'exact', head: true })
        .eq('project_id', id)
        .eq('status', 'vendu')
    )
  ]);

  const pace = buildSalesPace({
    views90d,
    leads,
    visits,
    reservations,
    signatures: lotsSold,
    unitsTotal: lotsTotal,
    reservations90d
  });

  return NextResponse.json({ ok: true, ...pace });
}
