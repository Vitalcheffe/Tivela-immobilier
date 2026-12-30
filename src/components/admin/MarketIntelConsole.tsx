'use client';

import { useEffect, useState } from 'react';

interface Aggregate {
  id: string;
  city: string;
  property_type: string;
  currency: string;
  price_per_sqm_median: number | null;
  listing_volume: number | null;
  source_site: string;
  period: string;
}

export function MarketIntelConsole() {
  const [aggregates, setAggregates] = useState<Aggregate[]>([]);
  const [leads, setLeads] = useState<Array<{ id: string; programme_name: string; developer_name: string | null; city: string; source_site: string }>>([]);
  const [events, setEvents] = useState<Array<{ id: string; adapter: string; level: string; message: string }>>([]);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState('');

  async function load() {
    try {
      const res = await fetch('/api/admin/market-intel');
      if (!res.ok) {
        setMessage('Lecture de la veille impossible.');
        return;
      }
      const body = await res.json();
      setPending(Boolean(body.pending_migration));
      setAggregates(body.aggregates ?? []);
      setLeads(body.leads ?? []);
      setEvents(body.events ?? []);
    } catch {
      setMessage('Lecture de la veille impossible.');
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function collect() {
    setMessage('Collecte en cours…');
    const res = await fetch('/api/admin/market-intel', { method: 'POST' });
    setMessage(res.ok ? 'Collecte terminée.' : 'Collecte impossible.');
    await load();
  }

  const maxVolume = Math.max(1, ...aggregates.map((row) => row.listing_volume ?? 0));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">Veille marché</h1>
          <p className="mt-1 text-sm text-muted">Agrégats publics uniquement. Aucune annonce concurrente n’est republiée.</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            className="rounded-lg border border-line px-3 py-2 text-sm"
            onClick={() => {
              window.location.href = '/api/admin/market-intel/export';
            }}
          >
            Export CSV
          </button>
          <button type="button" className="rounded-lg bg-ink px-3 py-2 text-sm text-white" onClick={() => void collect()}>
            Collecter
          </button>
        </div>
      </div>
      {pending ? <p className="text-sm text-muted">Migration 0013 requise.</p> : null}
      {message ? <p className="text-sm">{message}</p> : null}
      <div className="card p-5">
        <h2 className="font-semibold">Volumes d’annonces observés</h2>
        <div className="mt-4 space-y-2">
          {aggregates.slice(0, 12).map((row) => (
            <div key={row.id}>
              <div className="flex justify-between text-xs text-muted">
                <span>
                  {row.city} · {row.source_site}
                </span>
                <span className="tabular-nums">{row.listing_volume ?? '—'}</span>
              </div>
              <div className="mt-1 h-2 rounded-full bg-[#E7E3DC]">
                <div className="h-2 rounded-full bg-[#111111]" style={{ width: `${Math.round(((row.listing_volume ?? 0) / maxVolume) * 100)}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-muted">
              <th className="px-5 py-3">Ville</th>
              <th className="px-5 py-3">Type</th>
              <th className="px-5 py-3">Prix/m²</th>
              <th className="px-5 py-3">Volume</th>
              <th className="px-5 py-3">Période</th>
            </tr>
          </thead>
          <tbody>
            {aggregates.map((row) => (
              <tr key={row.id} className="border-b border-line last:border-0">
                <td className="px-5 py-3">{row.city}</td>
                <td className="px-5 py-3">{row.property_type}</td>
                <td className="px-5 py-3 tabular-nums">
                  {row.price_per_sqm_median ?? '—'} {row.currency}
                </td>
                <td className="px-5 py-3 tabular-nums">{row.listing_volume ?? '—'}</td>
                <td className="px-5 py-3">{row.period}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="card p-5">
        <h2 className="font-semibold">Leads programmes (interne)</h2>
        <ul className="mt-3 space-y-1 text-sm">
          {leads.map((lead) => (
            <li key={lead.id}>
              {lead.programme_name} · {lead.developer_name || 'promoteur inconnu'} · {lead.city}
            </li>
          ))}
        </ul>
      </div>
      <div className="card p-5">
        <h2 className="font-semibold">Journal adaptateurs</h2>
        <ul className="mt-3 space-y-1 text-xs text-muted">
          {events.map((event) => (
            <li key={event.id}>
              {event.adapter} · {event.level} · {event.message}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
