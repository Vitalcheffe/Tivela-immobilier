export const LEAD_STATUSES = [
  'new',
  'contacted',
  'qualified',
  'visit',
  'offer',
  'won',
  'lost',
  'closed'
] as const;

export type LeadPipelineStatus = (typeof LEAD_STATUSES)[number];

export const KANBAN_COLUMNS = ['new', 'contacted', 'visit', 'offer', 'won', 'lost'] as const;
export type KanbanColumn = (typeof KANBAN_COLUMNS)[number];

export function isLeadStatus(value: unknown): value is LeadPipelineStatus {
  return typeof value === 'string' && (LEAD_STATUSES as readonly string[]).includes(value);
}

/** Colonne kanban affichée. qualified → contacté, closed → gagné. */
export function kanbanColumn(status: string): KanbanColumn {
  if (status === 'qualified') return 'contacted';
  if (status === 'closed' || status === 'won') return 'won';
  if (status === 'lost') return 'lost';
  if (status === 'visit') return 'visit';
  if (status === 'offer') return 'offer';
  if (status === 'contacted') return 'contacted';
  return 'new';
}

export function isOpenLead(status: string): boolean {
  const column = kanbanColumn(status);
  return column !== 'won' && column !== 'lost';
}

export function isWonLead(status: string): boolean {
  return kanbanColumn(status) === 'won';
}

export const KANBAN_LABELS: Record<KanbanColumn, { fr: string; en: string; ar: string }> = {
  new: { fr: 'Nouveau', en: 'New', ar: 'جديد' },
  contacted: { fr: 'Contacté', en: 'Contacted', ar: 'تم التواصل' },
  visit: { fr: 'Visite', en: 'Viewing', ar: 'زيارة' },
  offer: { fr: 'Offre', en: 'Offer', ar: 'عرض' },
  won: { fr: 'Gagné', en: 'Won', ar: 'مغلق رابح' },
  lost: { fr: 'Perdu', en: 'Lost', ar: 'ضائع' }
};

export function periodStart(period: '7d' | '30d' | '90d', now = Date.now()): Date {
  const days = period === '7d' ? 7 : period === '90d' ? 90 : 30;
  return new Date(now - days * 24 * 60 * 60 * 1000);
}

export function parsePeriod(value: string | null): '7d' | '30d' | '90d' {
  if (value === '7d' || value === '90d') return value;
  return '30d';
}

export interface LeadKpiInput {
  status: string;
  created_at: string;
  first_touched_at?: string | null;
}

export interface LeadKpis {
  leads: number;
  contacted: number;
  won: number;
  lost: number;
  responseRate: number | null;
  slaHours: number | null;
  conversion: number | null;
}

export function computeLeadKpis(rows: LeadKpiInput[]): LeadKpis {
  const leads = rows.length;
  let contacted = 0;
  let won = 0;
  let lost = 0;
  let slaSum = 0;
  let slaCount = 0;

  for (const row of rows) {
    if (row.status !== 'new') contacted += 1;
    if (isWonLead(row.status)) won += 1;
    if (kanbanColumn(row.status) === 'lost') lost += 1;
    if (row.first_touched_at) {
      const hours = (Date.parse(row.first_touched_at) - Date.parse(row.created_at)) / 3_600_000;
      if (Number.isFinite(hours) && hours >= 0) {
        slaSum += hours;
        slaCount += 1;
      }
    }
  }

  return {
    leads,
    contacted,
    won,
    lost,
    responseRate: leads > 0 ? Math.round((contacted / leads) * 1000) / 10 : null,
    slaHours: slaCount > 0 ? Math.round((slaSum / slaCount) * 10) / 10 : null,
    conversion: leads > 0 ? Math.round((won / leads) * 1000) / 10 : null
  };
}

export function dailyBuckets(
  rows: Array<{ created_at: string }>,
  period: '7d' | '30d' | '90d',
  now = Date.now()
): Array<{ day: string; count: number }> {
  const days = period === '7d' ? 7 : period === '90d' ? 90 : 30;
  const buckets: Array<{ day: string; count: number }> = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    const date = new Date(now - i * 24 * 60 * 60 * 1000);
    buckets.push({ day: date.toISOString().slice(0, 10), count: 0 });
  }
  const index = new Map(buckets.map((bucket, i) => [bucket.day, i]));
  for (const row of rows) {
    const day = row.created_at.slice(0, 10);
    const at = index.get(day);
    if (at !== undefined) buckets[at].count += 1;
  }
  return buckets;
}
