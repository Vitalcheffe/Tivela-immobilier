'use client';

import { allZoneRefs, type ZoneRef } from './zone-lookup';

export interface RadarLead {
  id: string;
  name: string | null;
  budget: number | null;
  currency: 'MAD' | 'AED' | null;
  interest: string | null;
  score: number;
  status: string;
  createdAt: string;
}

function matchZone(lead: RadarLead, zones: ZoneRef[]): ZoneRef | null {
  const hay = `${lead.interest ?? ''}`.toLowerCase();
  const named = zones.find((zone) => hay.includes(zone.slug) || hay.includes(zone.name.fr.toLowerCase()) || hay.includes(zone.city));
  if (named) return named;
  if (lead.budget && lead.currency) {
    const affordable = zones
      .filter((zone) => zone.currency === lead.currency && zone.medianPricePerSqm * 80 <= (lead.budget ?? 0))
      .sort((a, b) => b.sampleCount - a.sampleCount);
    return affordable[0] ?? null;
  }
  return null;
}

export function DealRadar({ locale, leads }: { locale: string; leads: RadarLead[] }) {
  const lang = locale === 'en' || locale === 'ar' ? locale : 'fr';
  const zones = allZoneRefs();
  const ranked = [...leads]
    .map((lead) => {
      const zone = matchZone(lead, zones);
      const ageHours = lead.createdAt ? Math.max(0, (Date.now() - new Date(lead.createdAt).getTime()) / 36e5) : 0;
      const priority = lead.score + (lead.status === 'new' ? 12 : 0) + Math.min(20, ageHours / 6);
      return { lead, zone, priority, ageHours };
    })
    .sort((a, b) => b.priority - a.priority);

  return (
    <section className="tivela-os-panel">
      <h2 className="tivela-os-bento-title">{lang === 'en' ? 'Today' : 'Aujourd’hui'}</h2>
      {ranked.length === 0 ? (
        <p className="tivela-os-lead">—</p>
      ) : (
        <ol style={{ margin: '12px 0 0', paddingInlineStart: 18 }}>
          {ranked.slice(0, 8).map(({ lead, zone, priority, ageHours }) => (
            <li key={lead.id} style={{ marginBottom: 10 }}>
              <strong>{lead.name ?? lead.id}</strong> · score {lead.score} · {lead.status} · {ageHours.toFixed(0)} h
              <div className="tivela-os-lead">
                {lead.budget != null ? `${lead.budget.toLocaleString()} ${lead.currency ?? ''}` : 'budget —'} ·{' '}
                {zone ? `${zone.name[lang]} (${zone.slug})` : lang === 'en' ? 'no zone match' : 'pas de zone rapprochée'} · priorité {priority.toFixed(0)}
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
