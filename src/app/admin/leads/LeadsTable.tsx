'use client';

import { useMemo, useState } from 'react';
import { Download, Search } from 'lucide-react';
import { StatusPill } from '@/components/admin/StatusPill';
import { scoreBand } from '@/lib/lead-score';
import type { Lead } from '@/lib/types';

export function LeadsTable({ leads }: { leads: Lead[]; csv: string }) {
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
      setData(prev);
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

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
        <div className="relative flex-1">
          <Search size={14} className="absolute inset-y-0 start-3.5 my-auto text-muted pointer-events-none" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher un lead…" className="input !py-2.5 ps-10" />
        </div>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="input !w-auto !py-2.5">
          <option value="">Tous statuts</option>
          <option value="new">Nouveau</option>
          <option value="qualified">Qualifié</option>
          <option value="visit">Visite</option>
          <option value="closed">Closé</option>
        </select>
        <button onClick={exportCsv} className="btn-secondary !py-2.5 !px-4 shrink-0">
          <Download size={14} /> CSV
        </button>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm min-w-[760px]">
          <thead>
            <tr className="text-left text-xs uppercase tracking-wide text-muted border-b border-line">
              <th className="px-5 py-3">Lead</th>
              <th className="px-5 py-3">Profil</th>
              <th className="px-5 py-3">Source</th>
              <th className="px-5 py-3">Score</th>
              <th className="px-5 py-3">Statut</th>
              <th className="px-5 py-3">Intérêt</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((l) => {
              const band = scoreBand(l.lead_score);
              return (
                <tr key={l.id} className={`border-b border-line last:border-0 ${saving === l.id ? 'opacity-50' : ''}`}>
                  <td className="px-5 py-3">
                    <p className="font-medium">{l.name ?? '—'}</p>
                    <p className="text-xs text-muted">{l.phone ?? l.email ?? '—'}</p>
                  </td>
                  <td className="px-5 py-3 text-muted">{l.profile ?? '—'}</td>
                  <td className="px-5 py-3 text-muted">{l.source}</td>
                  <td className="px-5 py-3">
                    <span className={`font-semibold tabular-nums ${band === 'hot' ? 'text-brand' : ''}`}>{l.lead_score}</span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <StatusPill status={l.status} />
                      <select value={l.status} onChange={(e) => updateStatus(l.id, e.target.value as Lead['status'])} className="input !w-auto !py-1 text-xs">
                        <option value="new">Nouveau</option>
                        <option value="qualified">Qualifié</option>
                        <option value="visit">Visite</option>
                        <option value="closed">Closé</option>
                      </select>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-muted max-w-56 truncate">{l.interest ?? '—'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted">
            Aucun lead — le tableau se remplira dès les premières demandes réelles.
          </p>
        ) : null}
      </div>
    </div>
  );
}
