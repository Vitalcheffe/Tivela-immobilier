'use client';

import { useState } from 'react';
import type { MemoLocale } from './copy';
import { memoCopy } from './copy';

const PROFILES = ['resident', 'mre', 'gulf', 'europe', 'investor'] as const;
export type InvestorProfile = (typeof PROFILES)[number];

const STORAGE_KEY = 'tivela-memo-unlocked';

export function readMemoUnlocked(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function persistMemoUnlocked() {
  try {
    window.localStorage.setItem(STORAGE_KEY, '1');
  } catch {
    /* private mode */
  }
}

async function postLead(payload: Record<string, unknown>): Promise<boolean> {
  const sources = ['simulator', 'web'] as const;
  for (const source of sources) {
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...payload, source })
      });
      if (res.ok) return true;
    } catch {
      /* try fallback source */
    }
  }
  return false;
}

export function MemoUnlockCard({
  locale,
  interest,
  onUnlocked
}: {
  locale: MemoLocale;
  interest: string;
  onUnlocked: () => void;
}) {
  const copy = memoCopy(locale);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const profileLabel: Record<InvestorProfile, string> = {
    resident: copy.profileResident,
    mre: copy.profileMre,
    gulf: copy.profileGulf,
    europe: copy.profileEurope,
    investor: copy.profileInvestor
  };

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const name = String(data.get('name') ?? '').trim();
    const phone = String(data.get('whatsapp') ?? '').trim();
    const email = String(data.get('email') ?? '').trim();
    const profile = String(data.get('profile') ?? 'investor');
    if (!phone && !email) {
      setError(copy.contactRequired);
      return;
    }
    if (phone && phone.replace(/\s/g, '').length < 6) {
      setError(copy.contactRequired);
      return;
    }
    setBusy(true);
    setError(null);
    const ok = await postLead({
      name,
      phone: phone || null,
      email: email || null,
      interest: `${interest} · profil:${profile}`.slice(0, 600)
    });
    setBusy(false);
    if (!ok) {
      setError(copy.submitError);
      return;
    }
    persistMemoUnlocked();
    onUnlocked();
  }

  return (
    <div className="w-full max-w-md border border-[#E7E3DC] bg-[#FAF9F6] p-5 shadow-none sm:p-6">
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">{copy.gatedTitle}</p>
      <h3 className="mt-2 font-display text-2xl text-[#111111]">{copy.unlockTitle}</h3>
      <p className="mt-2 text-sm text-[#5C5852]">{copy.unlockLead}</p>
      <form onSubmit={onSubmit} className="mt-5 space-y-3">
        <label className="block text-xs font-semibold text-[#5C5852]">
          {copy.name}
          <input
            name="name"
            required
            minLength={2}
            autoComplete="name"
            className="mt-1.5 w-full border border-[#E7E3DC] bg-white px-3 py-2.5 text-sm text-[#111111] outline-none focus:border-[#111111]"
          />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-xs font-semibold text-[#5C5852]">
            {copy.whatsapp}
            <input
              name="whatsapp"
              type="tel"
              autoComplete="tel"
              className="mt-1.5 w-full border border-[#E7E3DC] bg-white px-3 py-2.5 text-sm text-[#111111] outline-none focus:border-[#111111]"
            />
          </label>
          <label className="block text-xs font-semibold text-[#5C5852]">
            {copy.email}
            <input
              name="email"
              type="email"
              autoComplete="email"
              className="mt-1.5 w-full border border-[#E7E3DC] bg-white px-3 py-2.5 text-sm text-[#111111] outline-none focus:border-[#111111]"
            />
          </label>
        </div>
        <label className="block text-xs font-semibold text-[#5C5852]">
          {copy.profile}
          <select
            name="profile"
            defaultValue="investor"
            className="mt-1.5 w-full border border-[#E7E3DC] bg-white px-3 py-2.5 text-sm text-[#111111] outline-none focus:border-[#111111]"
          >
            {PROFILES.map((profile) => (
              <option key={profile} value={profile}>
                {profileLabel[profile]}
              </option>
            ))}
          </select>
        </label>
        {error ? <p className="text-sm text-[#111111]">{error}</p> : null}
        <button
          type="submit"
          disabled={busy}
          className="inline-flex w-full items-center justify-center bg-[#111111] px-5 py-3 text-sm font-semibold text-[#FAF9F6] disabled:opacity-50"
        >
          {busy ? copy.submitting : copy.submit}
        </button>
      </form>
    </div>
  );
}
