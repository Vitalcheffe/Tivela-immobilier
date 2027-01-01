'use client';

import { useState } from 'react';
import { immersiveDeskFetch } from '@/features/offplan-immersive/client';
import type { ImmersiveLocale } from '@/features/offplan-immersive/types';
import { LOTS_CSV_TEMPLATE } from './csv-lots';

export function CatalogueEditor({ locale, projectId, slug }: { locale: ImmersiveLocale; projectId: string; slug: string }) {
  const [message, setMessage] = useState('');
  const [csv, setCsv] = useState(LOTS_CSV_TEMPLATE);

  async function patch(body: Record<string, unknown>) {
    const res = await immersiveDeskFetch(`/api/workspace/offplan-immersive/${projectId}`, {
      method: 'PATCH',
      body: JSON.stringify(body)
    });
    setMessage(res?.ok ? (locale === 'en' ? 'Saved.' : locale === 'ar' ? 'تم الحفظ.' : 'Enregistré.') : locale === 'en' ? 'Check the fields.' : 'Vérifiez les champs.');
  }

  return (
    <section className="mt-8 rounded-[28px] border border-[#E7E3DC] bg-white p-5">
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">
        {locale === 'en' ? 'Public page fields' : locale === 'ar' ? 'حقول الصفحة العامة' : 'Champs de la page publique'}
      </p>
      <h2 className="mt-2 font-display text-3xl tracking-tight">
        {locale === 'en' ? 'Copy, payment, legal, preview' : locale === 'ar' ? 'النص والدفع والقانون والمعاينة' : 'Textes, paiement, mentions, aperçu'}
      </h2>
      <form
        className="mt-5 grid gap-2 md:grid-cols-2"
        onSubmit={(event) => {
          event.preventDefault();
          const fd = new FormData(event.currentTarget);
          const payment = String(fd.get('payment') ?? '')
            .split('\n')
            .map((line) => line.trim())
            .filter(Boolean)
            .map((line) => {
              const [pct, ...rest] = line.split('%');
              const raw = rest.join('%').trim() || line;
              const dueMatch = raw.match(/(\d{4}-\d{2}(?:-\d{2})?)$/);
              const label = dueMatch ? raw.slice(0, dueMatch.index).trim() : raw;
              return { label_fr: label, label_en: label, label_ar: label, pct: Number(pct) || 0, due: dueMatch?.[1] ?? null };
            });
          const faqLine = String(fd.get('faq') ?? '').trim();
          void patch({
            action: 'catalogue',
            title_fr: String(fd.get('title_fr') ?? ''),
            title_en: String(fd.get('title_en') ?? ''),
            title_ar: String(fd.get('title_ar') ?? ''),
            description_fr: String(fd.get('description_fr') ?? ''),
            description_en: String(fd.get('description_en') ?? ''),
            description_ar: String(fd.get('description_ar') ?? ''),
            lat: Number(fd.get('lat') ?? '') || null,
            lng: Number(fd.get('lng') ?? '') || null,
            developer_slug: String(fd.get('developer_slug') ?? '') || null,
            handover_date: String(fd.get('handover_date') ?? '') || null,
            escrow_account: String(fd.get('escrow') ?? '') || null,
            rera_permit: String(fd.get('rera') ?? '') || null,
            oqood_ref: String(fd.get('oqood') ?? '') || null,
            title_reference: String(fd.get('title_ref') ?? '') || null,
            building_permit: String(fd.get('permit') ?? '') || null,
            amenities_fr: String(fd.get('amenities') ?? '')
              .split(',')
              .map((item) => item.trim())
              .filter(Boolean),
            payment_plan: payment.length ? payment : undefined,
            faq: faqLine
              ? [{ q_fr: faqLine, q_en: faqLine, q_ar: faqLine, a_fr: String(fd.get('faq_a') ?? ''), a_en: String(fd.get('faq_a') ?? ''), a_ar: String(fd.get('faq_a') ?? '') }]
              : undefined
          });
        }}
      >
        <input name="title_fr" placeholder="Titre FR" className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
        <input name="title_en" placeholder="Title EN" className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
        <input name="title_ar" placeholder="العنوان" className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
        <input name="developer_slug" placeholder="developer-slug" className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
        <textarea name="description_fr" placeholder="Description FR" className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm md:col-span-2" />
        <textarea name="description_en" placeholder="Description EN" className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
        <textarea name="description_ar" placeholder="الوصف" className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
        <input name="lat" placeholder="Lat" className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
        <input name="lng" placeholder="Lng" className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
        <input name="handover_date" type="date" className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
        <input name="amenities" placeholder="Piscine, Conciergerie" className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
        <input name="escrow" placeholder="Escrow" className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
        <input name="rera" placeholder="RERA" className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
        <input name="oqood" placeholder="Oqood" className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
        <input name="title_ref" placeholder="Titre / TF" className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
        <input name="permit" placeholder="Permis" className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
        <textarea name="payment" placeholder={'10% Réservation 2026-12\n20% Chantier 2027-03\n70% Livraison 2027-12'} className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm md:col-span-2" />
        <input name="faq" placeholder="Question" className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
        <input name="faq_a" placeholder="Réponse" className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
        <button type="submit" className="rounded-full bg-[#111111] px-4 py-2 text-sm font-semibold text-white md:col-span-2">
          {locale === 'en' ? 'Save public fields' : locale === 'ar' ? 'حفظ الحقول' : 'Enregistrer les champs'}
        </button>
      </form>

      <div className="mt-6">
        <p className="text-sm font-semibold">{locale === 'en' ? 'Lots CSV' : 'CSV des lots'}</p>
        <textarea value={csv} onChange={(event) => setCsv(event.target.value)} className="mt-2 min-h-[120px] w-full rounded-2xl border border-[#E7E3DC] px-3 py-2 font-mono text-xs" />
        <button
          type="button"
          onClick={() => void patch({ action: 'lots_csv', csv })}
          className="mt-2 rounded-full border border-[#E7E3DC] px-4 py-2 text-sm font-semibold"
        >
          {locale === 'en' ? 'Import lots' : locale === 'ar' ? 'استيراد الوحدات' : 'Importer les lots'}
        </button>
      </div>

      <p className="mt-5 text-sm">
        <a href={`/${locale}/workspace/promoteur/apercu/${projectId}`} className="font-semibold underline-offset-4 hover:underline">
          {locale === 'en' ? 'Live preview' : locale === 'ar' ? 'معاينة مباشرة' : 'Aperçu live'}
        </a>
        {' · '}
        <a href={`/${locale}/programmes/${slug}`} className="underline-offset-4 hover:underline">
          {locale === 'en' ? 'Public page' : locale === 'ar' ? 'الصفحة العامة' : 'Page publique'}
        </a>
      </p>
      {message ? <p className="mt-3 text-sm text-[#5C5852]">{message}</p> : null}
    </section>
  );
}
