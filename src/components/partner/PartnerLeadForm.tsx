'use client';

import { useState } from 'react';

const COPY = {
  fr: { title: 'Devenir partenaire', lead: 'Agence ou promoteur : laissez vos coordonnées. L’équipe Tivela revient vers vous.', name: 'Nom', email: 'Email', phone: 'Téléphone', company: 'Société', send: 'Envoyer', ok: 'Demande enregistrée.', error: 'L’envoi a échoué.' },
  en: { title: 'Become a partner', lead: 'Agency or developer: leave your details. The Tivela team will get back to you.', name: 'Name', email: 'Email', phone: 'Phone', company: 'Company', send: 'Send', ok: 'Request saved.', error: 'Sending failed.' },
  ar: { title: 'كن شريكاً', lead: 'وكالة أو مطوّر: اترك بياناتك. يعود إليك فريق تيڤيلا.', name: 'الاسم', email: 'البريد', phone: 'الهاتف', company: 'الشركة', send: 'إرسال', ok: 'تم تسجيل الطلب.', error: 'فشل الإرسال.' }
} as const;

export function PartnerLeadForm({ locale, role }: { locale: 'fr' | 'en' | 'ar'; role: 'agency' | 'developer' }) {
  const t = COPY[locale];
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: String(data.get('name') || '').trim(),
          email: String(data.get('email') || '').trim() || null,
          phone: String(data.get('phone') || '').trim() || null,
          interest: `Devenir partenaire ${role} — ${String(data.get('company') || '').trim()}`,
          source: 'web'
        })
      });
      if (!response.ok) {
        setError(t.error);
        return;
      }
      setSent(true);
      form.reset();
    } catch {
      setError(t.error);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section id="partenaire" className="border-t border-[#E7E3DC] bg-white">
      <div className="mx-auto max-w-[720px] px-4 py-14 md:px-6">
        <h2 className="font-display text-3xl font-semibold">{t.title}</h2>
        <p className="mt-3 text-sm leading-6 text-[#5C5852]">{t.lead}</p>
        {sent ? <p className="mt-6 text-sm font-semibold">{t.ok}</p> : (
          <form onSubmit={onSubmit} className="mt-6 grid gap-3">
            <input name="name" required minLength={2} autoComplete="name" placeholder={t.name} className="input" />
            <input name="company" autoComplete="organization" placeholder={t.company} className="input" />
            <input name="email" type="email" autoComplete="email" inputMode="email" placeholder={t.email} className="input" />
            <input name="phone" type="tel" autoComplete="tel" inputMode="tel" placeholder={t.phone} className="input" />
            {error ? <p className="text-sm text-red-700">{error}</p> : null}
            <button type="submit" disabled={busy} className="btn-primary min-h-11">{t.send}</button>
          </form>
        )}
      </div>
    </section>
  );
}
