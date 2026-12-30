'use client';

import { useState } from 'react';
import { useLocale } from 'next-intl';

export function PartnerApply() {
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  const [step, setStep] = useState(1);
  const [role, setRole] = useState<'agency' | 'developer'>('agency');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [org, setOrg] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          phone,
          source: 'web',
          interest: `Founding partner ${role} · ${org} · ${city}`
        })
      });
      if (!response.ok) throw new Error('lead');
      setDone(true);
    } catch {
      setError(locale === 'en' ? 'The application could not be saved. Try again.' : 'La candidature n’a pas pu être enregistrée. Réessayez.');
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="rounded-[28px] bg-white p-8 shadow-lift">
        <h2 className="text-2xl font-semibold">{locale === 'en' ? 'Application received' : 'Candidature reçue'}</h2>
        <p className="mt-2 text-sm text-muted">{locale === 'en' ? 'Tivela will review the partner request before any catalogue publication.' : 'Tivela examinera la demande partenaire avant toute publication au catalogue.'}</p>
      </div>
    );
  }

  return (
    <div className="rounded-[28px] bg-white p-6 shadow-lift md:p-8">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-cobalt">{step} / 3</p>
      {step === 1 ? (
        <div className="mt-4 grid gap-2">
          <button type="button" onClick={() => setRole('agency')} className={`rounded-2xl px-4 py-3 text-start font-semibold ${role === 'agency' ? 'bg-ink text-white' : 'bg-canvas'}`}>{locale === 'en' ? 'Agency' : 'Agence'}</button>
          <button type="button" onClick={() => setRole('developer')} className={`rounded-2xl px-4 py-3 text-start font-semibold ${role === 'developer' ? 'bg-ink text-white' : 'bg-canvas'}`}>{locale === 'en' ? 'Developer' : 'Promoteur'}</button>
        </div>
      ) : null}
      {step === 2 ? (
        <div className="mt-4 space-y-3">
          <input className="input" value={org} onChange={(e) => setOrg(e.target.value)} placeholder={locale === 'en' ? 'Organisation' : 'Organisation'} />
          <input className="input" value={city} onChange={(e) => setCity(e.target.value)} placeholder={locale === 'en' ? 'City or emirate' : 'Ville ou émirat'} />
        </div>
      ) : null}
      {step === 3 ? (
        <div className="mt-4 space-y-3">
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder={locale === 'en' ? 'Full name' : 'Nom complet'} autoComplete="name" />
          <input className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" autoComplete="email" />
          <input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={locale === 'en' ? 'Phone' : 'Téléphone'} autoComplete="tel" />
        </div>
      ) : null}
      {error ? <p className="mt-3 text-sm text-red-700">{error}</p> : null}
      <div className="mt-6 flex gap-3">
        {step > 1 ? <button type="button" className="btn-secondary" onClick={() => setStep((s) => s - 1)}>{locale === 'en' ? 'Back' : 'Retour'}</button> : null}
        {step < 3 ? (
          <button type="button" className="btn-primary" onClick={() => setStep((s) => s + 1)}>{locale === 'en' ? 'Continue' : 'Continuer'}</button>
        ) : (
          <button type="button" className="btn-primary" disabled={busy || name.length < 2 || !email} onClick={() => void submit()}>
            {locale === 'en' ? 'Send application' : 'Envoyer la candidature'}
          </button>
        )}
      </div>
    </div>
  );
}
