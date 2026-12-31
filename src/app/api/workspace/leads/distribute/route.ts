import { NextResponse } from 'next/server';
import { resolveActor, jsonError } from '@/lib/rbac-auth';
import { getSupabaseAdmin } from '@/lib/data';
import { canManageTeam } from '@/lib/rbac';
import { distributeLeadToAgent } from '@/lib/lead-distribution';
import { recordLeadEvent } from '@/lib/notifications';

export const runtime = 'nodejs';

/* ------------------------------------------------------------------ */
/* Répartition manuelle déclenchée par le patron d'agence :            */
/* tous les leads ouverts de l'agence sans porteur sont assignés à     */
/* l'agent actif le moins chargé. Retourne le détail de ce qui a été   */
/* fait — jamais de chiffre inventé.                                   */
/* ------------------------------------------------------------------ */

const OPEN_STATUSES = ['new', 'contacted', 'qualified', 'visit', 'offer'];
const MAX_PER_CALL = 50;

export async function POST(req: Request) {
  const actor = await resolveActor(req);
  if (!actor) return jsonError('unauthorized', 401);
  if (!canManageTeam(actor.role)) return jsonError('forbidden', 403);
  if (!actor.agencyId) return jsonError('forbidden', 403);
  const admin = getSupabaseAdmin();
  if (!admin) return jsonError('store_unavailable', 503);

  const { data: unassigned } = await admin
    .from('leads')
    .select('id')
    .eq('assigned_agency_id', actor.agencyId)
    .is('assigned_user_id', null)
    .in('status', OPEN_STATUSES)
    .order('created_at', { ascending: true })
    .limit(MAX_PER_CALL);

  const leadIds = (unassigned ?? []).map((row) => String(row.id));
  if (leadIds.length === 0) {
    return NextResponse.json({ ok: true, assigned: 0, leadIds: [] });
  }

  const assignedIds: string[] = [];
  for (const leadId of leadIds) {
    const assignee = await distributeLeadToAgent(admin, actor.agencyId, leadId);
    if (assignee) {
      assignedIds.push(leadId);
      await recordLeadEvent({
        leadId,
        actorUserId: actor.userId,
        kind: 'assigned',
        detail: 'distribution automatique (charge la plus légère)'
      }).catch(() => undefined);
    }
  }

  return NextResponse.json({ ok: true, assigned: assignedIds.length, leadIds: assignedIds });
}
