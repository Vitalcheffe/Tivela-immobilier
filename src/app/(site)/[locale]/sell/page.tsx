'use client';

import { useState } from 'react';
import { useLocale } from 'next-intl';
import { SmartEstimateWidget } from '@/components/estimate/SmartEstimateWidget';

export default function SellPage() {
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  const [step, setStep] = useState(1);
  const [done, setDone] = useState(false);
  const [form, setForm] = useState({ city: 'casablanca', type: 'villa', beds: '4', area: '280', price: '8500000', photo: '' });
  const loc = locale === 'en' || locale === 'ar' ? locale : 'fr';

  const copy = {
    fr: {
      pill: 'Vendeur',
      title: 'Publier votre',
      accent: 'bien',
      sub: 'Trois étapes. Le mandat devient visible pour les agents, qui peuvent envoyer une proposition.',
      continue: 'Continuer',
      publish: 'Publier le mandat',
      done: 'Mandat publié en démonstration.',
      doneSub: 'Ouvrez l’espace agent pour voir le mandat et envoyer une proposition.',
      mandates: 'Voir les mandats',
      photoNote: 'En démonstration, une photo éditoriale est associée si aucun lien n’est fourni. Aucune image générée.',
      beds: 'Chambres',
      area: 'Surface m²',
      photo: 'Lien photo réelle (optionnel en démo)',
      price: 'Prix cible',
      sideTitle: 'Un mandat clair, des agents qui proposent.',
      sideText: 'Photographie réelle, prix dans la devise active, et un workspace pour suivre les visites Casa ↔ Dubaï.',
      express: 'Vendre en express'
    },
    en: {
      pill: 'Seller',
      title: 'List your',
      accent: 'property',
      sub: 'Three steps. The mandate becomes visible to agents, who can send a representation pitch.',
      continue: 'Continue',
      publish: 'Publish mandate',
      done: 'Demo mandate published.',
      doneSub: 'Open the agent workspace to see the mandate and send a pitch.',
      mandates: 'View mandates',
      photoNote: 'In demo mode, an editorial photo is attached if no link is provided. No generated images.',
      beds: 'Bedrooms',
      area: 'Area m²',
      photo: 'Real photo link (optional in demo)',
      price: 'Target price',
      sideTitle: 'A clear mandate, agents who pitch.',
      sideText: 'Real photography, prices in the active currency, and a workspace to track Casa ↔ Dubai viewings.',
      express: 'Sell express'
    },
    ar: {
      pill: 'بائع',
      title: 'انشر',
      accent: 'عقارك',
      sub: 'ثلاث خطوات. يصبح التفويض ظاهراً للوكلاء الذين يمكنهم إرسال عرض تمثيل.',
      continue: 'متابعة',
      publish: 'نشر التفويض',
      done: 'تم نشر تفويض تجريبي.',
      doneSub: 'افتح مساحة الوكيل لرؤية التفويض وإرسال عرض.',
      mandates: 'عرض التفويضات',
      photoNote: 'في الوضع التجريبي تُرفق صورة تحريرية إذا لم يُقدَّم رابط. لا صور مولَّدة.',
      beds: 'غرف',
      area: 'المساحة م²',
      photo: 'رابط صورة حقيقية (اختياري في العرض)',
      price: 'السعر المستهدف',
      sideTitle: 'تفويض واضح، ووكلاء يقترحون.',
      sideText: 'تصوير حقيقي، أسعار بالعملة النشطة، ومساحة لمتابعة الزيارات بين الدار البيضاء ودبي.',
      express: 'بيع سريع'
    }
  }[loc];

  function publish() {
    const raw = window.localStorage.getItem('tivela-mandates');
    const list = raw ? JSON.parse(raw) as unknown[] : [];
    list.unshift({ ...form, id: `M-${Date.now()}`, status: 'open' });
    window.localStorage.setItem('tivela-mandates', JSON.stringify(list));
    setDone(true);
  }

  return (
    <div className="mx-auto max-w-[1180px] px-4 py-10 md:px-8">
      <div className="mb-10">
        <SmartEstimateWidget locale={loc} />
      </div>
      <div className="grid items-start gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="overflow-hidden rounded-[32px] bg-[linear-gradient(180deg,#dbeafe_0%,#f3e8ff_100%)] p-6 shadow-card">
          <span className="pill-peach">{copy.pill}</span>
          <h1 className="mt-4 font-display text-4xl font-semibold tracking-tight md:text-5xl">
            {copy.title} <em className="font-editorial text-cobalt">{copy.accent}</em>
          </h1>
          <p className="mt-3 text-sm leading-6 text-muted">{copy.sub}</p>
          <div className="relative mt-8 overflow-hidden rounded-[28px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/media/editorial/villa-horizon.jpg" alt="" className="h-64 w-full object-cover md:h-80" />
          </div>
          <p className="mt-5 text-lg font-semibold">{copy.sideTitle}</p>
          <p className="mt-2 text-sm leading-6 text-muted">{copy.sideText}</p>
          <a href={`/${loc}/vendre-express`} className="btn-secondary mt-5">{copy.express}</a>
        </div>

        <div>
          <div className="flex gap-2 text-xs">
            {[1, 2, 3].map((n) => <span key={n} className={`rounded-full px-3 py-1 ${step === n ? 'bg-ink text-white' : 'bg-white'}`}>{n}</span>)}
          </div>

          {done ? (
            <div className="mt-6 rounded-[28px] bg-white p-6 shadow-card">
              <p className="font-semibold">{copy.done}</p>
              <p className="mt-2 text-sm text-muted">{copy.doneSub}</p>
              <a href={`/${loc}/workspace/mandates`} className="btn-primary mt-4">{copy.mandates}</a>
            </div>
          ) : (
            <form className="mt-6 space-y-4 rounded-[28px] bg-white p-6 shadow-card" onSubmit={(e) => { e.preventDefault(); if (step < 3) setStep(step + 1); else publish(); }}>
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
                    <option value="apartment">{loc === 'en' ? 'Apartment' : loc === 'ar' ? 'شقة' : 'Appartement'}</option>
                    <option value="terrain">{loc === 'en' ? 'Land' : loc === 'ar' ? 'أرض' : 'Terrain'}</option>
                  </select>
                  <input className="input" value={form.beds} onChange={(e) => setForm({ ...form, beds: e.target.value })} placeholder={copy.beds} />
                  <input className="input" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} placeholder={copy.area} />
                </>
              ) : null}
              {step === 2 ? (
                <>
                  <input className="input" value={form.photo} onChange={(e) => setForm({ ...form, photo: e.target.value })} placeholder={copy.photo} />
                  <p className="text-xs text-muted">{copy.photoNote}</p>
                </>
              ) : null}
              {step === 3 ? (
                <input className="input" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder={copy.price} />
              ) : null}
              <button type="submit" className="btn-primary">{step < 3 ? copy.continue : copy.publish}</button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
