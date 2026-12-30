'use client';

import { useEffect, useState } from 'react';

function Lines({ title, data }: { title: string; data: Record<string, number> }) {
  const entries = Object.entries(data);
  return (
    <section className="card p-5">
      <h2 className="text-sm font-semibold">{title}</h2>
      {entries.length === 0 ? <p className="mt-2 text-sm text-muted">Aucune donnée.</p> : null}
      <ul className="mt-2 space-y-1 text-sm">
        {entries.map(([key, value]) => (
          <li key={key} className="flex justify-between gap-3">
            <span>{key}</span>
            <span className="tabular-nums">{value}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function AdminOverviewMetrics() {
  const [data, setData] = useState<{
    signups_by_role: Record<string, number>;
    listings_by_status: Record<string, number>;
    leads_by_source: Record<string, number>;
  } | null>(null);

  useEffect(() => {
    void fetch('/api/admin/overview')
      .then((res) => (res.ok ? res.json() : null))
      .then((body) => {
        if (body) setData(body);
      });
  }, []);

  if (!data) return null;
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Lines title="Inscriptions par rôle" data={data.signups_by_role} />
      <Lines title="Annonces par statut" data={data.listings_by_status} />
      <Lines title="Leads par source" data={data.leads_by_source} />
    </div>
  );
}
