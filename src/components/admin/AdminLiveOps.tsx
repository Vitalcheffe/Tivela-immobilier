'use client';

import { useEffect, useState } from 'react';

interface LivePayload {
  signups: number;
  listings: number;
  leads: number;
  moderation: number;
  events_24h: Record<string, number>;
  crons: Array<{ job: string; started_at: string; ok: boolean | null }>;
}

export function AdminLiveOps() {
  const [live, setLive] = useState<LivePayload | null>(null);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Array<{ kind: string; id: string; label: string | null; meta: string | null }>>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [bulkMsg, setBulkMsg] = useState('');

  async function refresh() {
    const res = await fetch('/api/admin/live');
    if (res.ok) setLive(await res.json());
  }

  useEffect(() => {
    void refresh();
    const timer = window.setInterval(() => void refresh(), 15000);
    return () => window.clearInterval(timer);
  }, []);

  async function search() {
    const res = await fetch(`/api/admin/search?q=${encodeURIComponent(query)}`);
    if (!res.ok) return;
    const body = await res.json();
    setResults(body.results ?? []);
  }

  async function bulk(action: 'publish' | 'reject' | 'status', status?: string) {
    const leadIds = results.filter((item) => item.kind === 'lead' && selected.includes(item.id)).map((item) => item.id);
    const listingIds = results.filter((item) => item.kind === 'listing' && selected.includes(item.id)).map((item) => item.id);
    if (action === 'status' && leadIds.length) {
      await fetch('/api/admin/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind: 'leads', ids: leadIds, action: 'status', status })
      });
    }
    if ((action === 'publish' || action === 'reject') && listingIds.length) {
      await fetch('/api/admin/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind: 'listings', ids: listingIds, action })
      });
    }
    setBulkMsg('Actions appliquées.');
    await search();
  }

  return (
    <div className="space-y-4">
      <section className="grid gap-3 md:grid-cols-4">
        {[
          ['Inscriptions', live?.signups],
          ['Annonces', live?.listings],
          ['Leads', live?.leads],
          ['Modération', live?.moderation]
        ].map(([label, value]) => (
          <div key={String(label)} className="rounded-2xl border border-[#E7E3DC] bg-white p-4">
            <p className="text-[11px] uppercase tracking-[0.12em] text-[#736E66]">{label}</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">{value ?? '—'}</p>
          </div>
        ))}
      </section>

      <section className="rounded-2xl border border-[#E7E3DC] bg-white p-4">
        <h2 className="text-sm font-semibold">Recherche globale</h2>
        <div className="mt-3 flex gap-2">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="flex-1 rounded-full border border-[#E7E3DC] px-3 py-2 text-sm"
            placeholder="Lead, annonce, compte, agence"
          />
          <button type="button" onClick={() => void search()} className="rounded-full bg-[#111111] px-4 py-2 text-sm font-semibold text-white">
            Chercher
          </button>
        </div>
        <ul className="mt-3 space-y-2">
          {results.map((item) => (
            <li key={`${item.kind}-${item.id}`} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={selected.includes(item.id)}
                onChange={(event) =>
                  setSelected((prev) => (event.target.checked ? [...prev, item.id] : prev.filter((id) => id !== item.id)))
                }
              />
              <span className="uppercase text-[11px] text-[#736E66]">{item.kind}</span>
              <span>{item.label ?? item.id}</span>
              <span className="text-[#736E66]">{item.meta}</span>
            </li>
          ))}
        </ul>
        {results.length > 0 ? (
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => void bulk('status', 'contacted')} className="rounded-full border border-[#E7E3DC] px-3 py-1 text-xs font-semibold">
              Leads → contacté
            </button>
            <button type="button" onClick={() => void bulk('publish')} className="rounded-full border border-[#E7E3DC] px-3 py-1 text-xs font-semibold">
              Publier les annonces
            </button>
            <button type="button" onClick={() => void bulk('reject')} className="rounded-full border border-[#E7E3DC] px-3 py-1 text-xs font-semibold">
              Rejeter les annonces
            </button>
          </div>
        ) : null}
        {bulkMsg ? <p className="mt-2 text-xs text-[#736E66]">{bulkMsg}</p> : null}
      </section>

      <section className="grid gap-3 md:grid-cols-2">
        <div className="rounded-2xl border border-[#E7E3DC] bg-white p-4">
          <h2 className="text-sm font-semibold">Événements 24 h</h2>
          <ul className="mt-2 space-y-1 text-sm">
            {Object.keys(live?.events_24h ?? {}).length === 0 ? <li className="text-[#736E66]">Aucun événement.</li> : null}
            {Object.entries(live?.events_24h ?? {}).map(([name, count]) => (
              <li key={name} className="flex justify-between">
                <span>{name}</span>
                <span className="tabular-nums">{count}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl border border-[#E7E3DC] bg-white p-4">
          <h2 className="text-sm font-semibold">Santé des crons</h2>
          <ul className="mt-2 space-y-1 text-sm">
            {(live?.crons ?? []).length === 0 ? <li className="text-[#736E66]">Aucun passage enregistré.</li> : null}
            {(live?.crons ?? []).map((cron) => (
              <li key={`${cron.job}-${cron.started_at}`} className="flex justify-between gap-3">
                <span>{cron.job}</span>
                <span>{cron.ok === false ? 'échec' : 'ok'} · {cron.started_at.slice(0, 16).replace('T', ' ')}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
