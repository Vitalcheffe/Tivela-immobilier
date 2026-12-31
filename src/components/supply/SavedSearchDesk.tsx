'use client';

import { useEffect, useState } from 'react';
import { authedFetch } from '@/lib/workspace-api';

export function SavedSearchDesk({ locale }: { locale: string }) {
  const fr = locale !== 'en' && locale !== 'ar';
  const ar = locale === 'ar';
  const [searches, setSearches] = useState<Array<{ id: string; city: string | null; category: string | null; max_price: number | null }>>([]);
  const [pending, setPending] = useState(false);

  async function load() {
    const res = await authedFetch('/api/workspace/searches');
    if (!res) return;
    const body = await res.json();
    setPending(Boolean(body.pending_migration));
    setSearches(body.searches ?? []);
  }

  useEffect(() => {
    void load();
  }, []);

  return (
    <section className="mb-6 rounded-[28px] border border-[#E7E3DC] bg-white p-5">
      <h2 className="font-display text-2xl tracking-tight">{fr ? 'Recherches enregistrées' : ar ? 'عمليات البحث المحفوظة' : 'Saved searches'}</h2>
      <p className="mt-1 text-sm text-[#736E66]">
        {fr ? 'Un e-mail part quand une annonce publiée correspond.' : ar ? 'يُرسل بريد إلكتروني عند نشر إعلان مطابق.' : 'An email is sent when a published listing matches.'}
      </p>
      {pending ? <p className="mt-2 text-sm text-[#736E66]">{fr ? 'Migration 0012 requise.' : ar ? 'يلزم الترحيل 0012.' : 'Migration 0012 required.'}</p> : null}
      <form
        className="mt-4 grid gap-2 md:grid-cols-4"
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          void authedFetch('/api/workspace/searches', {
            method: 'POST',
            body: JSON.stringify({
              city: String(form.get('city') || '') || null,
              category: String(form.get('category') || '') || null,
              max_price: form.get('max_price') ? Number(form.get('max_price')) : null,
              currency: String(form.get('currency') || 'MAD')
            })
          }).then(() => load());
        }}
      >
        <select name="city" className="min-h-11 rounded-2xl border border-[#E7E3DC] px-3 py-2 text-base" defaultValue="">
          <option value="">{fr ? 'Toutes les villes' : ar ? 'جميع المدن' : 'All cities'}</option>
          <option value="casablanca">Casablanca</option>
          <option value="marrakech">Marrakech</option>
          <option value="dubai">Dubai</option>
        </select>
        <select name="category" className="min-h-11 rounded-2xl border border-[#E7E3DC] px-3 py-2 text-base" defaultValue="">
          <option value="">{fr ? 'Tous les types' : ar ? 'جميع الأنواع' : 'All types'}</option>
          <option value="villa">Villa</option>
          <option value="penthouse">Penthouse</option>
        </select>
        <input name="max_price" type="number" placeholder={fr ? 'Prix max' : ar ? 'السعر الأقصى' : 'Max price'} className="min-h-11 rounded-2xl border border-[#E7E3DC] px-3 py-2 text-base" />
        <input type="hidden" name="currency" value="MAD" />
        <button type="submit" className="inline-flex min-h-11 items-center rounded-full bg-[#111111] px-4 text-sm font-semibold text-white">
          {fr ? 'Enregistrer' : ar ? 'حفظ' : 'Save'}
        </button>
      </form>
      <ul className="mt-3 space-y-1 text-sm text-[#736E66]">
        {searches.map((search) => (
          <li key={search.id}>
            {search.city || '—'} · {search.category || '—'} · {search.max_price ?? '—'}
          </li>
        ))}
      </ul>
    </section>
  );
}
