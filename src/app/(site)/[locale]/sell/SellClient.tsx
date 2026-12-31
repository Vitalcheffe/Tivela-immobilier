'use client';

import { useState } from 'react';
import { useLocale } from 'next-intl';
import Image from 'next/image';
import { IVORY_BLUR } from '@/lib/blur';
import { SmartEstimateWidget } from '@/components/estimate/SmartEstimateWidget';

const CITIES = [
  ['casablanca', 'Casablanca', 'الدار البيضاء'],
  ['rabat', 'Rabat', 'الرباط'],
  ['marrakech', 'Marrakech', 'مراكش'],
  ['tanger', 'Tanger', 'طنجة'],
  ['agadir', 'Agadir', 'أكادير'],
  ['dubai', 'Dubai', 'دبي'],
  ['abu-dhabi', 'Abu Dhabi', 'أبوظبي'],
  ['ras-al-khaimah', 'Ras Al Khaimah', 'رأس الخيمة'],
  ['sharjah', 'Sharjah', 'الشارقة']
] as const;

export function SellClient() {
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  const [step, setStep] = useState(1);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    city: 'casablanca',
    type: 'villa',
    beds: '4',
    area: '280',
    price: '',
    photo: '',
    name: '',
    phone: '',
    email: ''
  });
  const loc = locale === 'en' || locale === 'ar' ? locale : 'fr';

  const copy = {
    fr: {
      pill: 'Vendeur',
      title: 'Publier votre',
      accent: 'bien',
      sub: 'Trois étapes. Le mandat part au desk Tivela, qui le rend visible aux agents.',
      continue: 'Continuer',
      publish: 'Envoyer le mandat',
      done: 'Mandat envoyé.',
      doneSub: 'Le desk Tivela a reçu votre bien. Un conseiller vous recontacte.',
      mandates: 'Ouvrir l’espace propriétaire',
      photoNote: 'Ajoutez un lien vers une photo réelle du bien. Aucune image générée.',
      beds: 'Chambres',
      area: 'Surface m²',
      photo: 'Lien photo réelle',
      price: 'Prix cible',
      name: 'Nom',
      phone: 'WhatsApp / téléphone',
      email: 'Email',
      sideTitle: 'Un mandat clair, des agents qui proposent.',
      sideText: 'Photographie réelle, prix dans la devise active, et un workspace pour suivre les visites.',
      express: 'Vendre en express',
      fail: 'Le mandat n’a pas pu être envoyé. Réessayez.',
      needName: 'Indiquez votre nom.',
      needContact: 'Indiquez un WhatsApp ou un email.'
    },
    en: {
      pill: 'Seller',
      title: 'List your',
      accent: 'property',
      sub: 'Three steps. The mandate goes to the Tivela desk, which makes it visible to agents.',
      continue: 'Continue',
      publish: 'Send mandate',
      done: 'Mandate sent.',
      doneSub: 'The Tivela desk received your property. An advisor will contact you.',
      mandates: 'Open the owner workspace',
      photoNote: 'Add a link to a real photo of the property. No generated images.',
      beds: 'Bedrooms',
      area: 'Area m²',
      photo: 'Real photo link',
      price: 'Target price',
      name: 'Name',
      phone: 'WhatsApp / phone',
      email: 'Email',
      sideTitle: 'A clear mandate, agents who pitch.',
      sideText: 'Real photography, prices in the active currency, and a workspace to track viewings.',
      express: 'Sell express',
      fail: 'The mandate could not be sent. Try again.',
      needName: 'Add your name.',
      needContact: 'Add a WhatsApp number or an email.'
    },
    ar: {
      pill: 'بائع',
      title: 'انشر',
      accent: 'عقارك',
      sub: 'ثلاث خطوات. يصل التفويض إلى مكتب تيڤيلا ليظهر للوكلاء.',
      continue: 'متابعة',
      publish: 'إرسال التفويض',
      done: 'تم إرسال التفويض.',
      doneSub: 'استلم مكتب تيڤيلا عقارك. سيتواصل معك مستشار.',
      mandates: 'فتح مساحة المالك',
      photoNote: 'أضف رابطاً لصورة حقيقية للعقار. لا صور مولَّدة.',
      beds: 'غرف',
      area: 'المساحة م²',
      photo: 'رابط صورة حقيقية',
      price: 'السعر المستهدف',
      name: 'الاسم',
      phone: 'واتساب / هاتف',
      email: 'البريد',
      sideTitle: 'تفويض واضح، ووكلاء يقترحون.',
      sideText: 'تصوير حقيقي، أسعار بالعملة النشطة، ومساحة لمتابعة الزيارات.',
      express: 'بيع سريع',
      fail: 'تعذّر إرسال التفويض. أعد المحاولة.',
      needName: 'أدخل اسمك.',
      needContact: 'أدخل رقم واتساب أو بريداً إلكترونياً.'
    }
  }[loc];

  async function publish() {
    if (form.name.trim().length < 2) {
      setError(copy.needName);
      return;
    }
    if (form.phone.trim().length < 6 && !form.email.trim()) {
      setError(copy.needContact);
      return;
    }
    setBusy(true);
    setError('');
    const interest = ['Mandat vendeur', form.city, form.type, `${form.beds} ch`, `${form.area} m2`, form.price, form.photo]
      .filter(Boolean)
      .join(' · ');
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          phone: form.phone.trim() || null,
          email: form.email.trim() || null,
          interest: interest.slice(0, 600),
          source: 'web'
        })
      });
      if (!res.ok) {
        setError(copy.fail);
        return;
      }
      setDone(true);
    } catch {
      setError(copy.fail);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-[1180px] px-4 py-10 md:px-8">
      <div className="grid items-start gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="overflow-hidden rounded-[32px] border border-[#E7E3DC] bg-white p-6 shadow-card">
          <span className="pill-peach">{copy.pill}</span>
          <h1 className="mt-4 font-display text-4xl font-semibold tracking-tight md:text-5xl">
            {copy.title} <em className="font-editorial">{copy.accent}</em>
          </h1>
          <p className="mt-3 text-sm leading-6 text-muted">{copy.sub}</p>
          <div className="relative mt-8 overflow-hidden rounded-[28px]">
            <div className="relative h-64 w-full md:h-80">
              <Image src="/media/editorial/villa-horizon.webp" alt="" fill sizes="100vw" placeholder="blur" blurDataURL={IVORY_BLUR} className="object-cover" />
            </div>
          </div>
          <p className="mt-5 text-lg font-semibold">{copy.sideTitle}</p>
          <p className="mt-2 text-sm leading-6 text-muted">{copy.sideText}</p>
          <a href={`/${loc}/vendre-express`} className="btn-secondary mt-5">{copy.express}</a>
        </div>

        <div>
          <div className="mb-6">
            <SmartEstimateWidget locale={loc} />
          </div>
          <div className="flex gap-2 text-xs">
            {[1, 2, 3].map((n) => <span key={n} className={`rounded-full px-3 py-1 ${step === n ? 'bg-ink text-white' : 'bg-white'}`}>{n}</span>)}
          </div>

          {done ? (
            <div className="mt-6 rounded-[28px] bg-white p-6 shadow-card">
              <p className="font-semibold">{copy.done}</p>
              <p className="mt-2 text-sm text-muted">{copy.doneSub}</p>
              <a href={`/${loc}/workspace/proprietaire`} className="btn-primary mt-4">{copy.mandates}</a>
            </div>
          ) : (
            <form
              className="mt-6 space-y-4 rounded-[28px] bg-white p-6 shadow-card"
              onSubmit={(e) => {
                e.preventDefault();
                if (step < 3) setStep(step + 1);
                else void publish();
              }}
            >
              {step === 1 ? (
                <>
                  <select className="input" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })}>
                    {CITIES.map(([slug, en, ar]) => (
                      <option key={slug} value={slug}>{loc === 'ar' ? ar : en}</option>
                    ))}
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
                <>
                  <input className="input" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder={copy.price} />
                  <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder={copy.name} required />
                  <input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder={copy.phone} required />
                  <input className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder={copy.email} />
                </>
              ) : null}
              {error ? <p className="text-sm text-red-700">{error}</p> : null}
              <button type="submit" className="btn-primary" disabled={busy}>{step < 3 ? copy.continue : copy.publish}</button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
