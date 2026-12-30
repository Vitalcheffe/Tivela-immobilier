'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      if (res.status === 429) {
        setError('Trop de tentatives. Réessayez plus tard.');
        return;
      }
      if (res.status === 503) {
        setError('Supabase n’est pas configuré.');
        return;
      }
      if (res.status === 403) {
        setError('Ce compte n’a pas accès à la console.');
        return;
      }
      if (!res.ok) {
        setError('E-mail ou mot de passe incorrect.');
        return;
      }
      const next = params.get('next') || '/admin';
      const safeNext = next.startsWith('/admin') && !next.startsWith('//') ? next : '/admin';
      router.replace(safeNext);
      router.refresh();
    } catch {
      setError('Connexion impossible.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="card w-full max-w-md p-8 space-y-4">
      <div className="flex items-center gap-2">
        <span className="grid h-8 w-8 place-items-center rounded-full bg-[#111111] text-xs font-semibold text-white">TV</span>
        <h1 className="text-xl font-bold">Tivela Admin</h1>
      </div>
      <p className="text-sm text-muted">Connexion réservée aux comptes staff. Le mot de passe partagé n’est plus utilisé.</p>
      <label className="block">
        <span className="field-label">E-mail</span>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input" autoComplete="username" required />
      </label>
      <label className="block">
        <span className="field-label">Mot de passe</span>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="input" autoComplete="current-password" required />
      </label>
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      <button type="submit" disabled={busy} className="btn-primary w-full">Entrer</button>
    </form>
  );
}

export default function AdminLoginPage() {
  return (
    <div className="min-h-screen grid place-items-center px-4 bg-[#FAF9F6]">
      <Link href="/fr" className="absolute start-6 top-6 text-sm font-semibold">Tivela · Site</Link>
      <Suspense fallback={<div className="text-sm text-muted">Chargement…</div>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
