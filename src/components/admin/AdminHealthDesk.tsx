'use client';

import { useEffect, useState } from 'react';
import { Link } from '@/i18n/navigation';

/* ------------------------------------------------------------------ */
/* Santé Tivela (spec §6) : la page d'accueil admin dit l'essentiel    */
/* en 10 secondes — offre, demande, activation, assistant — puis       */
/* les actions recommandées, dérivées de compteurs réels. Zéro        */
/* état inventé : une journée calme s'affiche comme telle.             */
/* ------------------------------------------------------------------ */

interface HealthData {
  moderationPending: number;
  orphanLeads: number;
  leads7d: number;
  signups7d: number;
  conversations7d: number;
  dataHealth?: {
    zones: number;
    missingArabic: number;
    missingCoordinates: number;
    thinSamples: number;
    staleZones: number;
    genericSource: number;
    emiratesCovered: number;
    emiratesTotal: number;
  };
}

interface Tile {
  label: string;
  value: string;
  detail: string;
}

export function AdminHealthDesk() {
  const [health, setHealth] = useState<HealthData | null>(null);

  useEffect(() => {
    void fetch('/api/admin/overview')
      .then((res) => (res.ok ? res.json() : null))
      .then((body) => {
        if (body?.health) setHealth(body.health as HealthData);
      });
  }, []);

  if (!health) return null;

  const tiles: Tile[] = [
    {
      label: 'Modération',
      value: String(health.moderationPending),
      detail: health.moderationPending > 0 ? 'annonces et programmes en attente' : 'rien en attente'
    },
    {
      label: 'Demande (7 j)',
      value: String(health.leads7d),
      detail: health.orphanLeads > 0 ? `${health.orphanLeads} lead(s) sans propriétaire` : 'tous les leads ont un propriétaire'
    },
    {
      label: 'Activation (7 j)',
      value: String(health.signups7d),
      detail: 'nouveaux comptes'
    },
    {
      label: 'Assistant (7 j)',
      value: String(health.conversations7d),
      detail: 'conversations'
    }
  ];

  // Actions recommandées : dérivées des compteurs réels, jamais de supposition.
  const actions: Array<{ text: string; href: string | null }> = [];
  if (health.moderationPending > 0) {
    actions.push({ text: `Modérer ${health.moderationPending} élément(s) en attente — les plus anciens d'abord`, href: '/admin/moderation' });
  }
  if (health.orphanLeads > 0) {
    actions.push({ text: `${health.orphanLeads} lead(s) sans agence ni agent — router ou assigner`, href: '/admin/leads' });
  }
  if (health.signups7d === 0 && health.leads7d === 0) {
    actions.push({ text: 'Aucun signup ni lead cette semaine — relayer les pages persona (pour-promoteurs, pour-agences)', href: '/admin/previews' });
  }

  return (
    <section className="rounded-[28px] border border-line bg-white p-4 md:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-display text-xl font-semibold tracking-tight">Santé Tivela</h2>
        <p className="text-xs text-muted">7 derniers jours · compteurs réels</p>
      </div>
      <dl className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {tiles.map((tile) => (
          <div key={tile.label} className="rounded-2xl border border-line p-4">
            <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">{tile.label}</dt>
            <dd className="mt-1 font-display text-3xl tabular-nums">{tile.value}</dd>
            <dd className="mt-1 text-xs text-muted">{tile.detail}</dd>
          </div>
        ))}
      </dl>

      {health.dataHealth ? (
        <div className="mt-5">
          <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Matrice données marché</h3>
          <dl className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[
              ['Zones actives', health.dataHealth.zones],
              ['Sans nom arabe', health.dataHealth.missingArabic],
              ['Sans coordonnées', health.dataHealth.missingCoordinates],
              ['Échantillon < 20', health.dataHealth.thinSamples],
              ['Mise à jour > 180 j', health.dataHealth.staleZones],
              ['Source générique / IPAI', health.dataHealth.genericSource],
              ['Émirats avec médiane', `${health.dataHealth.emiratesCovered} / ${health.dataHealth.emiratesTotal}`]
            ].map(([label, value]) => (
              <div key={String(label)} className="rounded-2xl border border-line p-4">
                <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">{label}</dt>
                <dd className="mt-1 font-display text-2xl tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      ) : null}

      <div className="mt-5">
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">Actions recommandées</h3>
        {actions.length === 0 ? (
          <p className="mt-2 text-sm text-muted">Rien à débloquer — tout est à jour.</p>
        ) : (
          <ul className="mt-2 space-y-2">
            {actions.map((action) => (
              <li key={action.text}>
                {action.href ? (
                  <Link
                    href={action.href}
                    className="flex min-h-11 items-center justify-between gap-3 rounded-2xl border border-line px-4 py-2 text-sm font-medium hover:bg-[#FAF9F6]"
                  >
                    <span>{action.text}</span>
                    <span aria-hidden>→</span>
                  </Link>
                ) : (
                  <span className="flex min-h-11 items-center rounded-2xl border border-line px-4 py-2 text-sm text-muted">{action.text}</span>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
