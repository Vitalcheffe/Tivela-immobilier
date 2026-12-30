'use client';

import { useEffect, useState } from 'react';

interface AccountRow {
  user_id: string;
  role: string;
  display_name: string | null;
  email: string | null;
  status: string;
  account_tier: string;
  managed: boolean;
}

export function AccountsConsole() {
  const [q, setQ] = useState('');
  const [rows, setRows] = useState<AccountRow[]>([]);
  const [error, setError] = useState('');
  const [org, setOrg] = useState({ kind: 'agency', org_name: '', owner_email: '', owner_name: '', city: 'casablanca', country: 'MA' });

  async function load(query = q) {
    const res = await fetch(`/api/admin/accounts?q=${encodeURIComponent(query)}`);
    if (!res.ok) {
      setError('Impossible de charger les comptes.');
      return;
    }
    const body = (await res.json()) as { accounts: AccountRow[] };
    setRows(body.accounts ?? []);
  }

  useEffect(() => {
    void load('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function patch(userId: string, body: Record<string, unknown>) {
    const res = await fetch('/api/admin/accounts', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: userId, ...body })
    });
    if (!res.ok) setError('Mise à jour refusée.');
    await load();
  }

  async function onboard(event: React.FormEvent) {
    event.preventDefault();
    setError('');
    const res = await fetch('/api/admin/accounts/onboard', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(org)
    });
    if (!res.ok) {
      setError('Invitation impossible. Vérifiez SMTP et les Redirect URLs Supabase.');
      return;
    }
    await load();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Comptes</h1>
        <p className="text-sm text-muted mt-1">Recherche, suspension, palier et onboarding des grandes agences et promoteurs.</p>
      </div>
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void load();
        }}
        className="flex gap-2"
      >
        <input value={q} onChange={(e) => setQ(e.target.value)} className="input" placeholder="E-mail, nom ou rôle" />
        <button className="btn-secondary" type="submit">Chercher</button>
      </form>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm min-w-[760px]">
          <thead>
            <tr className="text-left text-xs uppercase tracking-wide text-muted border-b border-line">
              <th className="px-4 py-3">Compte</th>
              <th className="px-4 py-3">Rôle</th>
              <th className="px-4 py-3">Palier</th>
              <th className="px-4 py-3">Statut</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.user_id} className="border-b border-line last:border-0">
                <td className="px-4 py-3">
                  <p className="font-medium">{row.display_name ?? '—'}</p>
                  <p className="text-xs text-muted">{row.email ?? row.user_id}</p>
                </td>
                <td className="px-4 py-3">{row.role}{row.managed ? ' · managed' : ''}</td>
                <td className="px-4 py-3">
                  <select className="input !w-auto !py-1 text-xs" value={row.account_tier} onChange={(e) => void patch(row.user_id, { account_tier: e.target.value })}>
                    <option value="basic">basic</option>
                    <option value="premium">premium</option>
                  </select>
                </td>
                <td className="px-4 py-3">{row.status}</td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    className="btn-secondary !py-1 !px-3 text-xs"
                    onClick={() => void patch(row.user_id, { status: row.status === 'suspended' ? 'active' : 'suspended' })}
                  >
                    {row.status === 'suspended' ? 'Réactiver' : 'Suspendre'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <form onSubmit={onboard} className="card p-5 grid gap-3 md:grid-cols-2">
        <h2 className="md:col-span-2 text-lg font-semibold">Onboarder une grande agence ou un promoteur</h2>
        <select className="input" value={org.kind} onChange={(e) => setOrg({ ...org, kind: e.target.value })}>
          <option value="agency">Agence premium / managed</option>
          <option value="developer">Promoteur premium / managed</option>
        </select>
        <input className="input" placeholder="Organisation" value={org.org_name} onChange={(e) => setOrg({ ...org, org_name: e.target.value })} required />
        <input className="input" placeholder="Nom du responsable" value={org.owner_name} onChange={(e) => setOrg({ ...org, owner_name: e.target.value })} required />
        <input className="input" type="email" placeholder="E-mail du responsable" value={org.owner_email} onChange={(e) => setOrg({ ...org, owner_email: e.target.value })} required />
        <input className="input" placeholder="Ville" value={org.city} onChange={(e) => setOrg({ ...org, city: e.target.value })} required />
        <select className="input" value={org.country} onChange={(e) => setOrg({ ...org, country: e.target.value })}>
          <option value="MA">Maroc</option>
          <option value="AE">Émirats</option>
        </select>
        <button className="btn-primary md:col-span-2" type="submit">Créer et envoyer l’invitation</button>
      </form>
    </div>
  );
}
