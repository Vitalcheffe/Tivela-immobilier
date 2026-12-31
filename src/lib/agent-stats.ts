/* ------------------------------------------------------------------ */
/* Statistiques par agent pour le cockpit d'agence.                    */
/* Agrégation pure sur les leads : charge, réactivité, conversion.     */
/* Aucune donnée inventée : un agent sans lead affiche zéro.           */
/* ------------------------------------------------------------------ */

export interface AgentStatLead {
  assigned_user_id: string | null;
  status: string;
  created_at: string | null;
  first_touched_at: string | null;
}

export interface AgentStats {
  userId: string;
  openLeads: number;
  totalLeads: number;
  wonLeads: number;
  conversionPct: number | null;
  medianResponseHours: number | null;
  overdueCount: number;
}

const OPEN_STATUSES = new Set(['new', 'contacted', 'qualified', 'visit', 'offer']);
const SLA_HOURS = 24;

function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const raw = sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  // Arrondi à 1 décimale : valeur stable et prête à afficher (évite le bruit
  // flottant type 5.9999998 quand les timestamps réels tombent pile).
  return Math.round(raw * 10) / 10;
}

/** Agrège les leads d'une agence en statistiques par agent assigné. */
export function computeAgentStats(leads: AgentStatLead[]): Map<string, AgentStats> {
  const byUser = new Map<string, AgentStatLead[]>();
  for (const lead of leads) {
    const key = lead.assigned_user_id ?? '';
    const list = byUser.get(key) ?? [];
    list.push(lead);
    byUser.set(key, list);
  }

  const stats = new Map<string, AgentStats>();
  for (const [userId, userLeads] of byUser) {
    const responseHours = userLeads
      .filter((lead) => lead.first_touched_at && lead.created_at)
      .map((lead) =>
        Math.max(
          0,
          (new Date(lead.first_touched_at as string).getTime() - new Date(lead.created_at as string).getTime()) /
            3_600_000
        )
      );
    const total = userLeads.length;
    const won = userLeads.filter((lead) => lead.status === 'won').length;
    const now = Date.now();
    const overdue = userLeads.filter(
      (lead) =>
        OPEN_STATUSES.has(lead.status) &&
        !lead.first_touched_at &&
        lead.created_at &&
        now - new Date(lead.created_at).getTime() > SLA_HOURS * 3_600_000
    ).length;

    stats.set(userId, {
      userId,
      openLeads: userLeads.filter((lead) => OPEN_STATUSES.has(lead.status)).length,
      totalLeads: total,
      wonLeads: won,
      conversionPct: total > 0 ? Math.round((won / total) * 100) : null,
      medianResponseHours: median(responseHours),
      overdueCount: overdue
    });
  }
  return stats;
}
