/* ------------------------------------------------------------------ */
/* Répartition des leads entre les agents d'une agence.                */
/* Règle : l'agent actif à la charge la plus légère (leads ouverts),   */
/* départage par le moins de retards SLA puis par ordre d'ancienneté   */
/* du siège (le plus ancien d'abord). Pure et testée.                  */
/* ------------------------------------------------------------------ */

export interface AssignCandidate {
  userId: string;
  seatRole: string;
  active: boolean;
  createdAt: string | null;
}

export interface LoadSignals {
  /** Leads ouverts par utilisateur (tous statuts actifs). */
  openByUser: Map<string, number>;
  /** Leads en retard de SLA par utilisateur. */
  overdueByUser: Map<string, number>;
}

export function pickLeastLoadedAgent(
  candidates: AssignCandidate[],
  signals: LoadSignals
): string | null {
  const agents = candidates.filter((candidate) => candidate.active && candidate.seatRole === 'agent');
  if (agents.length === 0) return null;

  const score = (agent: AssignCandidate): number =>
    (signals.openByUser.get(agent.userId) ?? 0) * 100 +
    (signals.overdueByUser.get(agent.userId) ?? 0) * 10_000;

  let best = agents[0];
  let bestScore = score(best);
  let bestAge = best.createdAt ? Date.parse(best.createdAt) : Number.MAX_SAFE_INTEGER;
  for (const agent of agents.slice(1)) {
    const agentScore = score(agent);
    const agentAge = agent.createdAt ? Date.parse(agent.createdAt) : Number.MAX_SAFE_INTEGER;
    if (agentScore < bestScore || (agentScore === bestScore && agentAge < bestAge)) {
      best = agent;
      bestScore = agentScore;
      bestAge = agentAge;
    }
  }
  return best.userId;
}

/* ------------------------------------------------------------------ */
/* Côté serveur : distribution réelle des leads d'une agence.          */
/* ------------------------------------------------------------------ */

import type { SupabaseClient } from '@supabase/supabase-js';

const OPEN_LEAD_STATUSES = ['new', 'contacted', 'qualified', 'visit', 'offer'];

/**
 * Assigne un lead à l'agent actif le moins chargé de l'agence.
 * Renvoie l'utilisateur assigné, ou null si aucun agent actif.
 */
export async function distributeLeadToAgent(
  admin: SupabaseClient,
  agencyId: string,
  leadId: string
): Promise<string | null> {
  const { data: seats } = await admin
    .from('agency_seats')
    .select('user_id, seat_role, status, created_at')
    .eq('agency_id', agencyId)
    .eq('status', 'active')
    .not('user_id', 'is', null);
  const candidates: AssignCandidate[] = (seats ?? [])
    .filter((seat) => seat.user_id)
    .map((seat) => ({
      userId: String(seat.user_id),
      seatRole: String(seat.seat_role ?? 'agent'),
      active: true,
      createdAt: seat.created_at ? String(seat.created_at) : null
    }));
  if (candidates.length === 0) return null;

  const { data: openLeads } = await admin
    .from('leads')
    .select('assigned_user_id, status, created_at, first_touched_at')
    .eq('assigned_agency_id', agencyId)
    .in('status', OPEN_LEAD_STATUSES)
    .limit(500);

  const openByUser = new Map<string, number>();
  const overdueByUser = new Map<string, number>();
  const now = Date.now();
  for (const lead of (openLeads ?? []) as { assigned_user_id: string | null; first_touched_at: string | null; created_at: string | null }[]) {
    if (!lead.assigned_user_id) continue;
    openByUser.set(lead.assigned_user_id, (openByUser.get(lead.assigned_user_id) ?? 0) + 1);
    if (!lead.first_touched_at && lead.created_at && now - Date.parse(lead.created_at) > 24 * 3_600_000) {
      overdueByUser.set(lead.assigned_user_id, (overdueByUser.get(lead.assigned_user_id) ?? 0) + 1);
    }
  }

  const assignee = pickLeastLoadedAgent(candidates, { openByUser, overdueByUser });
  if (!assignee) return null;

  const { error } = await admin
    .from('leads')
    .update({ assigned_user_id: assignee, assigned_agency_id: agencyId })
    .eq('id', leadId);
  if (error) return null;
  return assignee;
}
