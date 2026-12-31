'use client';

import { useState } from 'react';
import { Check, Send } from 'lucide-react';
import type { DevLocale } from '@/lib/dev-locale';
import { LEAD_COPY } from '@/components/developments/copy';

async function postLead(payload: Record<string, string | null>) {
  const res = await fetch('/api/leads', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return res.ok;
}

export function BrochureLeadForm({ locale, projectSlug, projectTitle }: { locale: DevLocale; projectSlug: string; projectTitle: string }) {
  const t = LEAD_COPY[locale];
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const name = String(fd.get('name') ?? '').trim();
    const phone = String(fd.get('whatsapp') ?? '').trim();
    const email = String(fd.get('email') ?? '').trim();
    const budget = String(fd.get('budget') ?? '').trim();
    const interest = [
      'offplan_brochure',
      projectTitle,
      projectSlug,
      budget ? `budget: ${budget}` : null
    ]
      .filter(Boolean)
      .join(' · ');

    setBusy(true);
    setError(false);
    try {
      // `/api/leads` currently accepts `brochure` (not `offplan_brochure`); keep the
      // off-plan source in `interest` so high-ticket developer leads stay identifiable.
      const saved = await postLead({
        name,
        phone: phone || null,
        email: email || null,
        interest: interest.slice(0, 600),
        interest_property: projectSlug,
        source: 'brochure'
      });
      if (!saved) {
        setError(true);
        return;
      }
      setSent(true);
      form.reset();
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <div className="rounded-card border border-line bg-white p-6 shadow-card">
        <div className="flex items-start gap-3">
          <Check className="mt-0.5 text-yield" size={18} />
          <p className="text-sm leading-relaxed">{t.success}</p>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="rounded-card border border-line bg-white p-5 shadow-card md:p-6">
      <p className="eyebrow">{t.title}</p>
      <p className="mt-2 text-sm leading-relaxed text-muted">{t.intro}</p>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="field-label">{t.name}</span>
          <input name="name" required minLength={2} className="input" autoComplete="name" />
        </label>
        <label className="block">
          <span className="field-label">{t.whatsapp}</span>
          <input name="whatsapp" required minLength={6} type="tel" className="input" autoComplete="tel" inputMode="tel" />
        </label>
      </div>
      <label className="mt-3 block">
        <span className="field-label">{t.email}</span>
        <input name="email" required type="email" className="input" autoComplete="email" inputMode="email" />
      </label>
      <label className="mt-3 block">
        <span className="field-label">{t.budget}</span>
        <input name="budget" required className="input" placeholder={t.budgetPlaceholder} inputMode="numeric" />
      </label>
      {error ? <p className="mt-3 text-sm text-gold">{t.error}</p> : null}
      <button type="submit" disabled={busy} className="btn-primary mt-5 w-full disabled:opacity-50">
        {busy ? t.sending : t.submit} <Send size={14} />
      </button>
      <p className="mt-3 text-xs leading-relaxed text-muted">{t.privacy}</p>
    </form>
  );
}
