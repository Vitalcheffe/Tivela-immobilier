'use client';

import { useEffect, useState } from 'react';

interface Row {
  id: string;
  title?: string;
  title_fr?: string;
  city: string;
  slug: string;
}

export function ModerationQueue() {
  const [listings, setListings] = useState<Row[]>([]);
  const [programmes, setProgrammes] = useState<Row[]>([]);
  const [pending, setPending] = useState(false);
  const [reason, setReason] = useState('');
  const [message, setMessage] = useState('');

  async function load() {
    const res = await fetch('/api/admin/moderation');
    const body = await res.json();
    setPending(Boolean(body.pending_migration));
    setListings(body.listings ?? []);
    setProgrammes(body.programmes ?? []);
  }

  useEffect(() => {
    void load();
  }, []);

  async function decide(kind: 'listing' | 'programme', id: string, decision: 'approve' | 'reject') {
    const res = await fetch('/api/admin/moderation', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind, id, decision, reason: decision === 'reject' ? reason : undefined })
    });
    setMessage(res.ok ? 'Décision enregistrée.' : 'Décision impossible.');
    await load();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Modération</h1>
        <p className="mt-1 text-sm text-muted">Annonces et programmes soumis, en attente de publication.</p>
      </div>
      {pending ? <p className="text-sm text-muted">La migration 0011 n’est pas encore appliquée.</p> : null}
      <label className="block text-sm">
        Motif de refus
        <input value={reason} onChange={(event) => setReason(event.target.value)} className="mt-1 w-full rounded-xl border border-line px-3 py-2" />
      </label>
      {message ? <p className="text-sm">{message}</p> : null}
      <Queue title="Annonces" kind="listing" rows={listings} onDecide={decide} />
      <Queue title="Programmes" kind="programme" rows={programmes} onDecide={decide} />
    </div>
  );
}

function Queue({
  title,
  kind,
  rows,
  onDecide
}: {
  title: string;
  kind: 'listing' | 'programme';
  rows: Row[];
  onDecide: (kind: 'listing' | 'programme', id: string, decision: 'approve' | 'reject') => void;
}) {
  return (
    <section className="card p-5">
      <h2 className="text-lg font-semibold">{title}</h2>
      {rows.length === 0 ? <p className="mt-3 text-sm text-muted">Rien en attente.</p> : null}
      <ul className="mt-3 space-y-3">
        {rows.map((row) => (
          <li key={row.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
            <div>
              <p className="font-medium">{row.title_fr || row.title}</p>
              <p className="text-xs text-muted">{row.city} · {row.slug}</p>
            </div>
            <div className="flex gap-2">
              <button type="button" className="rounded-full bg-[#111111] px-3 py-1.5 text-xs font-semibold text-white" onClick={() => onDecide(kind, row.id, 'approve')}>
                Publier
              </button>
              <button type="button" className="rounded-full border border-line px-3 py-1.5 text-xs font-semibold" onClick={() => onDecide(kind, row.id, 'reject')}>
                Refuser
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
