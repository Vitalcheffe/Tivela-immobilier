'use client';

import { useState } from 'react';

export function EstimateLeadForm({ locale }: { locale: 'fr' | 'en' | 'ar' }) {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const copy =
    locale === 'en'
      ? { title: 'Receive a seller follow-up', name: 'Name', phone: 'Phone', email: 'Email', send: 'Request a callback', ok: 'Request saved.', fail: 'The request could not be saved.' }
      : locale === 'ar'
        ? { title: 'متابعة بائع', name: 'الاسم', phone: 'الهاتف', email: 'البريد', send: 'طلب اتصال', ok: 'تم حفظ الطلب.', fail: 'تعذّر حفظ الطلب.' }
        : { title: 'Recevoir un suivi vendeur', name: 'Nom', phone: 'Téléphone', email: 'E-mail', send: 'Demander un rappel', ok: 'Demande enregistrée.', fail: 'La demande n’a pas pu être enregistrée.' };

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const res = await fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: String(form.get('name') || ''),
        phone: String(form.get('phone') || ''),
        email: String(form.get('email') || '') || null,
        interest: 'Estimation vendeur Tivela',
        source: 'estimate'
      })
    });
    if (!res.ok) {
      setError(copy.fail);
      return;
    }
    setSent(true);
    void fetch('/api/analytics/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event: 'estimate_submit', locale })
    });
  }

  return (
    <section className="rounded-[28px] border border-[#E7E3DC] bg-white p-5">
      <h2 className="font-display text-2xl tracking-tight">{copy.title}</h2>
      {sent ? <p className="mt-3 text-sm">{copy.ok}</p> : null}
      {error ? <p className="mt-3 text-sm text-red-700">{error}</p> : null}
      {!sent ? (
        <form onSubmit={(event) => void onSubmit(event)} className="mt-4 grid min-w-0 gap-3 md:grid-cols-4">
          <input name="name" required minLength={2} placeholder={copy.name} autoComplete="name" className="min-h-11 w-full min-w-0 rounded-full border border-[#E7E3DC] px-3 py-2 text-base" />
          <input name="phone" required minLength={6} placeholder={copy.phone} type="tel" autoComplete="tel" inputMode="tel" className="min-h-11 w-full min-w-0 rounded-full border border-[#E7E3DC] px-3 py-2 text-base" />
          <input name="email" type="email" placeholder={copy.email} autoComplete="email" inputMode="email" className="min-h-11 w-full min-w-0 rounded-full border border-[#E7E3DC] px-3 py-2 text-base" />
          <button type="submit" className="w-full min-w-0 rounded-full bg-[#111111] px-4 py-2 text-sm font-semibold text-white">
            {copy.send}
          </button>
        </form>
      ) : null}
    </section>
  );
}
