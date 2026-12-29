'use client';

import { useMemo, useState } from 'react';
import { Download, Search } from 'lucide-react';
import { StatusPill } from '@/components/admin/StatusPill';
import { scoreBand } from '@/lib/lead-score';
import type { Lead } from '@/lib/types';

/** Table CRM — filtres, tri, mise à jour du statut (Supabase si configuré) et export CSV. */
export function LeadsTable({ leads, csv }: { leads: Lead[]; csv: string }) {
  const [data, setData] = useState(leads);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [saving, setSaving] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return data.filter((l) => {
      if (status && l.status !== status) return false;
      if (!q) return true;
      const hay = `${l.name ?? ''} ${l.phone ?? ''} ${l.email ?? ''} ${l.interest ?? ''}`.toLowerCase();
      return hay.includes(q.toLowerCase());
    });
  }, [data, q, status]);

  async function updateStatus(id: string, next: Lead['status']) {
    setSaving(id);
    const prev = data;
    setData((rows) => rows.map((l) => (l.id === id ? { ...l, status: next } : l)));
    try {
      const res = await fetch('/api/admin/leads', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: next })
      });
      if (!res.ok) throw new Error();
    } catch {
      setData(prev); // rollback
    } finally {
      setSaving(null);
    }
  }

  function exportCsv() {
    const header = 'id,created_at,name,phone,email,budget,currency,profile,source,lead_score,status,interest';
    const rows = filtered.map((l) =>
      [l.id, l.created_at, l.name ?? '', l.phone ?? '', l.email ?? '', l.budget ?? '', l.currency ?? '', l.profile ?? '', l.source, l.lead_score, l.status, (l.interest ?? '').replace(/[,;\n]/g, ' ')]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(',')
    );
    const blob = new Blob(['\ufeff' + [header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tivela-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  void csv; // version serveur (fallback sans JS)

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
        <div className="relative flex-1">
          <Search size={14} className="absolute inset-y-0 start-3.5 my-auto text-slate pointer-events-none" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Rechercher un lead…"
            className="input-dark !py-2.5 ps-10"
          />
        </div>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="input-dark !w-auto !py-2.5">
          <option value="">Tous statuts</option>
          <option value="new">Nouveau</option>
          <option value="qualified">Qualifié</option>
          <option value="visit">Visite</option>
          <option value="closed">Closé</option>
        </select>
        <button onClick={exportCsv} className="btn-ghost-dark !py-2.5 !px-4 shrink-0">
          <Download size={14} /> CSV
        </button>
      </div>

      <div className="rounded-[4px] border border-limestone/12 bg-charcoal overflow-x-auto">
        <table className="w-full text-[13px] min-w-[760px]">
          <thead>
            <tr className="text-left text-[10px] uppercase tracking-[0.16em] text-slate border-b border-limestone/10">
              <th className="px-5 py-3.5 font-medium">Lead</th>
              <th className="px-5 py-3.5 font-medium">Profil</th>
              <th className="px-5 py-3.5 font-medium">Source</th>
              <th className="px-5 py-3.5 font-medium">Score</th>
              <th className="px-5 py-3.5 font-medium">Statut</th>
              <th className="px-5 py-3.5 font-medium">Intérêt</th>
              <th className="px-5 py-3.5 font-medium">Créé</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((l) => {
              const band = scoreBand(l.lead_score);
              return (
                <tr key={l.id} className={`border-b border-limestone/6 last:border-0 hover:bg-charcoal-2/60 transition-colors ${saving === l.id ? 'opacity-50' : ''}`}>
                  <td className="px-5 py-3.5">
                    <p className="text-alabaster">{l.name ?? '—'}</p>
                    <p className="text-[11px] text-slate">{l.phone ?? l.email ?? '—'}</p>
                  </td>
                  <td className="px-5 py-3.5 text-slate">{l.profile ?? '—'}</td>
                  <td className="px-5 py-3.5 text-slate">{l.source}</td>
                  <td className="px-5 py-3.5">
                    <span className={`font-semibold tabular-nums ${band === 'hot' ? 'text-brass' : band === 'warm' ? 'text-alabaster' : 'text-slate'}`}>
                      {l.lead_score}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <StatusPill status={l.status} />
                      <select
                        value={l.status}
                        onChange={(e) => updateStatus(l.id, e.target.value as Lead['status'])}
                        className="bg-transparent text-[11px] text-slate border border-limestone/15 rounded-[2px] px-1.5 py-1 cursor-pointer hover:text-alabaster"
                        aria-label="Changer le statut"
                      >
                        <option value="new">→ Nouveau</option>
                        <option value="qualified">→ Qualifié</option>
                        <option value="visit">→ Visite</option>
                        <option value="closed">→ Closé</option>
                      </select>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-slate max-w-56 truncate">{l.interest ?? '—'}</td>
                  <td className="px-5 py-3.5 text-slate text-[12px] whitespace-nowrap">
                    {new Date(l.created_at).toLocaleDateString('fr-FR', { timeZone: 'UTC' })}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="text-[11px] text-slate/70">
        {filtered.length} / {data.length} leads — export CSV filtré.
      </p>
    </div>
  );
}
