'use client';

import { useState } from 'react';
import { useLocale } from 'next-intl';
import { SmartEstimateWidget } from '@/components/estimate/SmartEstimateWidget';

export default function SellPage() {
  const locale = useLocale();
  const [step, setStep] = useState(1);
  const [done, setDone] = useState(false);
  const [form, setForm] = useState({ city: 'casablanca', type: 'villa', beds: '4', area: '280', price: '8500000', photo: '' });

  function publish() {
    const raw = window.localStorage.getItem('tivela-mandates');
    const list = raw ? JSON.parse(raw) as unknown[] : [];
    list.unshift({ ...form, id: `M-${Date.now()}`, status: 'open' });
    window.localStorage.setItem('tivela-mandates', JSON.stringify(list));
    setDone(true);
  }

  const loc = (locale === 'en' || locale === 'ar' ? locale : 'fr') as 'fr' | 'en' | 'ar';

  return (
    <div className="mx-auto max-w-5xl px-4 py-16">
      <div className="mb-12">
        <SmartEstimateWidget locale={loc} />
      </div>
      <div className="mx-auto max-w-2xl">
      <p className="text-xs font-semibold uppercase tracking-widest text-muted">Vendeur</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight">{locale === 'en' ? 'List your property' : 'Publier votre bien'}</h1>
      <p className="mt-3 text-sm text-muted">Trois étapes. Le mandat devient visible pour les agents, qui peuvent envoyer une proposition.</p>
      <div className="mt-8 flex gap-2 text-xs">
        {[1, 2, 3].map((n) => <span key={n} className={`rounded-full px-3 py-1 ${step === n ? 'bg-ink text-white' : 'bg-surface'}`}>{n}</span>)}
      </div>

      {done ? (
        <div className="mt-8 rounded-2xl border border-line p-6">
          <p className="font-semibold">Mandat publié en démonstration.</p>
          <p className="mt-2 text-sm text-muted">Ouvrez l’espace agent pour voir le mandat et envoyer une proposition.</p>
          <a href={`/${locale}/workspace/mandates`} className="btn-primary mt-4">Voir les mandats</a>
        </div>
      ) : (
        <form className="mt-8 space-y-4" onSubmit={(e) => { e.preventDefault(); if (step < 3) setStep(step + 1); else publish(); }}>
          {step === 1 ? (
            <>
              <select className="input" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })}>
                <option value="casablanca">Casablanca</option>
                <option value="marrakech">Marrakech</option>
                <option value="tanger">Tanger</option>
                <option value="dubai">Dubai</option>
              </select>
              <select className="input" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                <option value="villa">Villa</option>
                <option value="apartment">Appartement</option>
                <option value="terrain">Terrain</option>
              </select>
              <input className="input" value={form.beds} onChange={(e) => setForm({ ...form, beds: e.target.value })} placeholder="Chambres" />
              <input className="input" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} placeholder="Surface m²" />
            </>
          ) : null}
          {step === 2 ? (
            <>
              <input className="input" value={form.photo} onChange={(e) => setForm({ ...form, photo: e.target.value })} placeholder="Lien photo réelle (optionnel en démo)" />
              <p className="text-xs text-muted">En démonstration, une photo éditoriale est associée si aucun lien n’est fourni. Aucune image générée.</p>
            </>
          ) : null}
          {step === 3 ? (
            <input className="input" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="Prix cible" />
          ) : null}
          <button type="submit" className="btn-primary">{step < 3 ? 'Continuer' : 'Publier le mandat'}</button>
        </form>
      )}
      </div>
    </div>
  );
}
