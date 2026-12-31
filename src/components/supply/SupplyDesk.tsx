'use client';

import { useEffect, useState } from 'react';
import { authedFetch, getWorkspaceAccessToken } from '@/lib/workspace-api';
import { ListingCopyReview } from '@/features/listings-copy/ListingCopyReview';
import { LimitReachedCard } from './LimitReachedCard';

interface ListingRow {
  id: string;
  title_fr: string;
  description_fr?: string | null;
  listing_state: string;
  rejection_reason: string | null;
  city: string;
  category?: string;
  base_price?: number;
  currency?: 'MAD' | 'AED';
  surface_min?: number;
  bedrooms_min?: number | null;
}

export function SupplyDesk({ locale, mode }: { locale: string; mode: 'listing' | 'programme' }) {
  const fr = locale !== 'en' && locale !== 'ar';
  const ar = locale === 'ar';
  const [rows, setRows] = useState<ListingRow[]>([]);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState('');
  const [metrics, setMetrics] = useState<{ views: number; leads: number; conversion: number | null } | null>(null);
  const [limitHit, setLimitHit] = useState<{ currentCount: number; limit: number } | null>(null);

  async function load() {
    const endpoint = mode === 'listing' ? '/api/workspace/listings' : '/api/workspace/programmes';
    const res = await authedFetch(endpoint);
    if (!res) return;
    const body = await res.json();
    setPending(Boolean(body.pending_migration));
    const list = mode === 'listing' ? body.listings ?? [] : (body.programmes ?? []).map((row: { id: string; title: string; publication_state: string; rejection_reason: string | null; city: string }) => ({
      id: row.id,
      title_fr: row.title,
      listing_state: row.publication_state,
      rejection_reason: row.rejection_reason,
      city: row.city
    }));
    setRows(list);
    const metricRes = await authedFetch('/api/workspace/metrics');
    if (metricRes?.ok) setMetrics(await metricRes.json());
  }

  useEffect(() => {
    void load();
    // load closes over mode; rerun when the desk switches listing/programme.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  async function createListing(form: FormData) {
    const res = await authedFetch('/api/workspace/listings', {
      method: 'POST',
      body: JSON.stringify({
        title: String(form.get('title') || ''),
        description: String(form.get('description') || ''),
        city: String(form.get('city') || ''),
        category: String(form.get('category') || 'villa'),
        price: Number(form.get('price')),
        currency: String(form.get('currency') || 'MAD'),
        surface: Number(form.get('surface')),
        bedrooms: Number(form.get('bedrooms') || 0)
      })
    });
    if (res?.status === 409) {
      const body = (await res.json().catch(() => ({}))) as { currentCount?: number; limit?: number };
      setLimitHit({ currentCount: body.currentCount ?? 0, limit: body.limit ?? 0 });
      return;
    }
    setLimitHit(null);
    setMessage(res?.ok ? (fr ? 'Brouillon enregistré.' : ar ? 'تم حفظ المسودة.' : 'Draft saved.') : fr ? 'Création impossible.' : ar ? 'تعذّر الإنشاء.' : 'Could not create.');
    await load();
  }

  async function createProgramme(form: FormData) {
    const price = Number(form.get('price'));
    const res = await authedFetch('/api/workspace/programmes', {
      method: 'POST',
      body: JSON.stringify({
        title: String(form.get('title') || ''),
        city: String(form.get('city') || ''),
        country: String(form.get('city')) === 'dubai' ? 'AE' : 'MA',
        units: [{ label: 'A1', bedrooms: Number(form.get('bedrooms') || 2), surface: Number(form.get('surface')), price }],
        payment_plan: [
          { label: String(form.get('plan') || '20 / 80'), pct: 20 },
          { label: 'Livraison', pct: 80 }
        ],
        milestones: [{ label: String(form.get('milestone') || 'Lancement'), date: String(form.get('delivery') || '') }],
        price_from: price,
        delivery_quarter: String(form.get('delivery') || ''),
        submit: false
      })
    });
    if (res?.status === 409) {
      const body = (await res.json().catch(() => ({}))) as { currentCount?: number; limit?: number };
      setLimitHit({ currentCount: body.currentCount ?? 0, limit: body.limit ?? 0 });
      return;
    }
    setLimitHit(null);
    setMessage(res?.ok ? (fr ? 'Programme enregistré en brouillon.' : ar ? 'تم حفظ المشروع كمسودة.' : 'Programme saved as draft.') : fr ? 'Création impossible.' : ar ? 'تعذّر الإنشاء.' : 'Could not create.');
    await load();
  }

  async function submit(id: string) {
    const url = mode === 'listing' ? `/api/workspace/listings/${id}` : `/api/workspace/programmes/${id}`;
    const res = await authedFetch(url, { method: 'PATCH', body: JSON.stringify(mode === 'listing' ? { submit: true } : {}) });
    const body = res ? await res.json() : null;
    setMessage(body?.listing_state || body?.publication_state || (fr ? 'Soumission impossible.' : ar ? 'تعذّر الإرسال.' : 'Submit failed.'));
    await load();
  }

  async function upload(id: string, file: File, kind: 'image' | 'brochure') {
    const token = await getWorkspaceAccessToken();
    const data = new FormData();
    data.set('file', file);
    data.set('listing_id', id);
    data.set('kind', kind);
    const res = await fetch('/api/workspace/media', {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      body: data
    });
    setMessage(res.ok ? (fr ? 'Média ajouté.' : ar ? 'تمت إضافة الوسائط.' : 'Media added.') : fr ? 'Média refusé.' : ar ? 'رُفضت الوسائط.' : 'Media rejected.');
    await load();
  }

  return (
    <section className="mb-6 rounded-[28px] border border-[#E7E3DC] bg-white p-5">
      {limitHit ? (
        <div className="mb-4">
          <LimitReachedCard
            mode={mode}
            locale={locale}
            currentCount={limitHit.currentCount}
            limit={limitHit.limit}
            views30d={metrics ? metrics.views : null}
            leads30d={metrics ? metrics.leads : null}
          />
        </div>
      ) : null}
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#736E66]">
        {mode === 'listing' ? (fr ? 'Mes annonces' : ar ? 'إعلاناتي' : 'My listings') : fr ? 'Mes programmes' : ar ? 'مشاريعي' : 'My programmes'}
      </p>
      <h2 className="mt-2 font-display text-2xl tracking-tight">
        {fr ? 'Publier une offre réelle' : ar ? 'انشر عرضًا حقيقيًا' : 'Publish a real offer'}
      </h2>
      <p className="mt-2 text-sm text-[#736E66]">
        {fr
          ? 'Brouillon, puis soumission. Les organisations premium ou managed vérifiées sont publiées sans file.'
          : 'Draft, then submit. Verified premium or managed organisations publish without the queue.'}
      </p>
      {metrics ? (
        <p className="mt-3 text-sm tabular-nums">
          {fr ? 'Vues' : ar ? 'مشاهدات' : 'Views'} {metrics.views} · Leads {metrics.leads} · {fr ? 'Conversion' : ar ? 'تحويل' : 'Conversion'}{' '}
          {metrics.conversion == null ? '—' : `${metrics.conversion} %`}
          <span className="text-[#736E66]"> · leads / vues</span>
        </p>
      ) : null}
      {pending ? <p className="mt-3 text-sm text-[#736E66]">{fr ? 'Migration 0011 requise.' : ar ? 'يلزم الترحيل 0011.' : 'Migration 0011 required.'}</p> : null}
      <form
        className="mt-4 grid gap-3 md:grid-cols-2"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          void (mode === 'listing' ? createListing(form) : createProgramme(form));
        }}
      >
        <input name="title" required minLength={4} placeholder={fr ? 'Titre' : ar ? 'العنوان' : 'Title'} className="min-h-11 rounded-2xl border border-[#E7E3DC] px-3 py-2 text-base" />
        <select name="city" className="min-h-11 rounded-2xl border border-[#E7E3DC] px-3 py-2 text-base" defaultValue="casablanca">
          <option value="casablanca">Casablanca</option>
          <option value="marrakech">Marrakech</option>
          <option value="rabat">Rabat</option>
          <option value="tanger">Tanger</option>
          <option value="agadir">Agadir</option>
          <option value="dubai">Dubai</option>
        </select>
        {mode === 'listing' ? (
          <select name="category" className="min-h-11 rounded-2xl border border-[#E7E3DC] px-3 py-2 text-base" defaultValue="villa">
            <option value="villa">Villa</option>
            <option value="penthouse">Penthouse</option>
            <option value="terrain">{fr ? 'Terrain' : ar ? 'أرض' : 'Land'}</option>
            <option value="off_plan">Off-plan</option>
          </select>
        ) : (
          <input name="plan" placeholder={fr ? 'Plan de paiement' : ar ? 'خطة الدفع' : 'Payment plan'} className="min-h-11 rounded-2xl border border-[#E7E3DC] px-3 py-2 text-base" />
        )}
        <select name="currency" className="min-h-11 rounded-2xl border border-[#E7E3DC] px-3 py-2 text-base" defaultValue="MAD">
          <option value="MAD">MAD</option>
          <option value="AED">AED</option>
        </select>
        <input name="price" type="number" required min={1} placeholder={fr ? 'Prix' : ar ? 'السعر' : 'Price'} className="min-h-11 rounded-2xl border border-[#E7E3DC] px-3 py-2 text-base" />
        <input name="surface" type="number" required min={1} placeholder="m²" className="min-h-11 rounded-2xl border border-[#E7E3DC] px-3 py-2 text-base" />
        <input name="bedrooms" type="number" min={0} placeholder={fr ? 'Chambres' : ar ? 'غرف النوم' : 'Bedrooms'} className="min-h-11 rounded-2xl border border-[#E7E3DC] px-3 py-2 text-base" />
        {mode === 'programme' ? (
          <>
            <input name="milestone" placeholder={fr ? 'Jalon' : ar ? 'مرحلة' : 'Milestone'} className="min-h-11 rounded-2xl border border-[#E7E3DC] px-3 py-2 text-base" />
            <input name="delivery" placeholder="T4 2027" className="min-h-11 rounded-2xl border border-[#E7E3DC] px-3 py-2 text-base" />
          </>
        ) : (
          <textarea name="description" required minLength={20} placeholder={fr ? 'Description' : ar ? 'الوصف' : 'Description'} className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm md:col-span-2" />
        )}
        <button type="submit" className="inline-flex min-h-11 items-center rounded-full bg-[#111111] px-4 text-sm font-semibold text-white md:col-span-2">
          {fr ? 'Enregistrer le brouillon' : ar ? 'حفظ المسودة' : 'Save draft'}
        </button>
      </form>
      {message ? <p className="mt-3 text-sm">{message}</p> : null}
      <ul className="mt-4 space-y-3">
        {rows.map((row) => (
          <li key={row.id} className="rounded-2xl border border-[#E7E3DC] p-3">
            <p className="text-sm font-semibold">{row.title_fr}</p>
            <p className="text-xs text-[#736E66]">
              {row.city} · {row.listing_state}
              {row.rejection_reason ? ` · ${row.rejection_reason}` : ''}
            </p>
            {mode === 'listing' && row.description_fr && row.base_price && row.surface_min ? (
              <ListingCopyReview
                locale={locale}
                propertyId={row.id}
                facts={{
                  title: row.title_fr,
                  description: row.description_fr,
                  city: row.city,
                  category: row.category || 'villa',
                  price: row.base_price,
                  currency: row.currency === 'AED' ? 'AED' : 'MAD',
                  surface: row.surface_min,
                  bedrooms: row.bedrooms_min ?? undefined
                }}
              />
            ) : null}
            <div className="mt-2 flex flex-wrap gap-2">
              {row.listing_state !== 'published' ? (
                <button type="button" className="rounded-full bg-[#111111] px-3 py-1 text-xs font-semibold text-white" onClick={() => void submit(row.id)}>
                  {fr ? 'Soumettre' : ar ? 'إرسال' : 'Submit'}
                </button>
              ) : null}
              <label className="rounded-full border border-[#E7E3DC] px-3 py-1 text-xs font-semibold">
                {fr ? 'Photo' : ar ? 'صورة' : 'Photo'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) void upload(row.id, file, 'image');
                  }}
                />
              </label>
              {mode === 'programme' ? (
                <label className="rounded-full border border-[#E7E3DC] px-3 py-1 text-xs font-semibold">
                  Brochure
                  <input
                    type="file"
                    accept="application/pdf"
                    className="sr-only"
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (file) void upload(row.id, file, 'brochure');
                    }}
                  />
                </label>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
