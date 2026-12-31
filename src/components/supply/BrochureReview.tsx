'use client';

import { useEffect, useState } from 'react';
import { catalogFetch } from './catalog-client';

interface ProgrammeDraft {
  id: string;
  title: string;
  city: string;
  zone: string | null;
  address: string | null;
  description_fr: string | null;
  description_en: string | null;
  description_ar: string | null;
  developer_name: string | null;
  delivery_quarter: string | null;
  price_from_mad: number | null;
  price_from_aed: number | null;
  country: string;
  field_confidence?: Record<string, number>;
  units?: Array<{ label: string; bedrooms: number; surface: number; price: number }>;
  publication_state: string;
}

export function BrochureReview({ id, locale, admin = false }: { id: string; locale: string; admin?: boolean }) {
  const fr = locale !== 'en' && locale !== 'ar';
  const ar = locale === 'ar';
  const [draft, setDraft] = useState<ProgrammeDraft | null>(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const path = admin ? `/api/admin/catalog/programmes/${id}` : `/api/workspace/catalog/programmes/${id}`;
    void catalogFetch(path, undefined, admin).then(async (res) => {
      if (!res?.ok) return;
      const body = await res.json();
      setDraft(body.programme);
    });
  }, [id, admin]);

  if (!draft) return null;

  async function save(submit: boolean) {
    if (!draft) return;
    const path = admin ? `/api/admin/catalog/programmes/${draft.id}` : `/api/workspace/catalog/programmes/${draft.id}`;
    const priceFrom = draft.country === 'AE' ? draft.price_from_aed : draft.price_from_mad;
    const res = await catalogFetch(
      path,
      {
        method: 'PATCH',
        body: JSON.stringify({
          title: draft.title,
          city: draft.city,
          zone: draft.zone,
          address: draft.address,
          description_fr: draft.description_fr,
          description_en: draft.description_en,
          description_ar: draft.description_ar,
          developer_name: draft.developer_name,
          delivery_quarter: draft.delivery_quarter,
          price_from: priceFrom ?? undefined,
          units: draft.units,
          submit
        })
      },
      admin
    );
    const body = res ? await res.json() : null;
    setMessage(body?.publication_state || (fr ? 'Enregistrement impossible.' : ar ? 'تعذّر الحفظ.' : 'Save failed.'));
  }

  const confidence = draft.field_confidence ?? {};

  return (
    <section className="mb-6 rounded-[28px] border border-[#E7E3DC] bg-white p-5">
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#736E66]">{fr ? 'Relecture' : ar ? 'المراجعة' : 'Review'}</p>
      <h2 className="mt-2 font-display text-2xl tracking-tight">{draft.title}</h2>
      <p className="mt-1 text-xs text-[#736E66]">
        {draft.publication_state} · {admin ? 'admin' : 'workspace'}
      </p>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <label className="text-sm">
          {fr ? 'Nom' : ar ? 'الاسم' : 'Name'} {confidence.programme_name != null ? `· ${Math.round(confidence.programme_name * 100)} %` : ''}
          <input className="mt-1 w-full rounded-2xl border border-[#E7E3DC] px-3 py-2" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
        </label>
        <label className="text-sm">
          {fr ? 'Ville' : ar ? 'المدينة' : 'City'}
          <input className="mt-1 w-full rounded-2xl border border-[#E7E3DC] px-3 py-2" value={draft.city} onChange={(e) => setDraft({ ...draft, city: e.target.value })} />
        </label>
        <label className="text-sm">
          {fr ? 'Quartier' : ar ? 'الحي' : 'Area'}
          <input className="mt-1 w-full rounded-2xl border border-[#E7E3DC] px-3 py-2" value={draft.zone ?? ''} onChange={(e) => setDraft({ ...draft, zone: e.target.value })} />
        </label>
        <label className="text-sm">
          {fr ? 'Adresse' : ar ? 'العنوان' : 'Address'}
          <input className="mt-1 w-full rounded-2xl border border-[#E7E3DC] px-3 py-2" value={draft.address ?? ''} onChange={(e) => setDraft({ ...draft, address: e.target.value })} />
        </label>
        <label className="text-sm md:col-span-2">
          Description FR
          <textarea className="mt-1 w-full rounded-2xl border border-[#E7E3DC] px-3 py-2" rows={4} value={draft.description_fr ?? ''} onChange={(e) => setDraft({ ...draft, description_fr: e.target.value })} />
        </label>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" className="rounded-full border border-[#E7E3DC] px-4 py-2 text-sm font-semibold" onClick={() => void save(false)}>
          {fr ? 'Enregistrer' : ar ? 'حفظ' : 'Save'}
        </button>
        <button type="button" className="inline-flex min-h-11 items-center rounded-full bg-[#111111] px-4 text-sm font-semibold text-white" onClick={() => void save(true)}>
          {fr ? 'Soumettre à la modération' : ar ? 'إرسال للاعتماد' : 'Submit for moderation'}
        </button>
      </div>
      {message ? <p className="mt-3 text-sm">{message}</p> : null}
    </section>
  );
}
