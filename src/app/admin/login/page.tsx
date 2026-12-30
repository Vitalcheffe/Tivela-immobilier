'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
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
        body: JSON.stringify({ password })
      });
      if (res.status === 503) {
        setError('Admin is locked until ADMIN_PASSWORD and ADMIN_SESSION_SECRET are configured.');
        return;
      }
      if (!res.ok) {
        setError('Invalid credentials.');
        return;
      }
      const next = params.get('next') || '/admin';
      const safeNext = next.startsWith('/admin') && !next.startsWith('//') ? next : '/admin';
      router.replace(safeNext);
      router.refresh();
    } catch {
      setError('Unable to sign in.');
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
      <p className="text-sm text-muted">Authenticated access only. Leads and conversations stay private.</p>
      <label className="block">
        <span className="field-label">Password</span>
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="input" autoComplete="current-password" required />
      </label>
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      <button type="submit" disabled={busy} className="btn-primary w-full">Sign in</button>
    </form>
  );
}

export default function AdminLoginPage() {
  return (
    <div className="min-h-screen grid place-items-center px-4 bg-[#FAF9F6]">
      <Link href="/fr" className="absolute start-6 top-6 text-sm font-semibold">Tivela · Site</Link>
      <Suspense fallback={<div className="text-sm text-muted">Loading…</div>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
