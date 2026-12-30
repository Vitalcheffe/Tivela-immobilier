import type { LeadStatus } from '@/lib/types';

const STYLES: Record<LeadStatus, string> = {
  new: 'bg-surface text-muted border-line',
  contacted: 'bg-brand-soft text-brand border-brand/20',
  qualified: 'bg-brand-soft text-brand border-brand/20',
  visit: 'bg-amber-50 text-amber-800 border-amber-200',
  offer: 'bg-amber-50 text-amber-800 border-amber-200',
  won: 'bg-yield-soft text-yield border-yield/20',
  lost: 'bg-surface text-muted border-line',
  closed: 'bg-yield-soft text-yield border-yield/20'
};

const LABELS: Record<LeadStatus, string> = {
  new: 'Nouveau',
  contacted: 'Contacté',
  qualified: 'Qualifié',
  visit: 'Visite',
  offer: 'Offre',
  won: 'Gagné',
  lost: 'Perdu',
  closed: 'Closé'
};

export function StatusPill({ status }: { status: LeadStatus }) {
  return (
    <span className={`inline-flex px-2 py-0.5 rounded-md border text-[11px] font-semibold ${STYLES[status]}`}>
      {LABELS[status]}
    </span>
  );
}
