'use client';

import { useState } from 'react';
import { authedFetch } from '@/lib/workspace-api';

interface CopyDraft {
  title_fr: string;
  title_en: string;
  title_ar: string;
  description_fr: string;
  description_en: string;
  description_ar: string;
  engine: string;
}

export function ListingCopyReview({
  locale,
  propertyId,
  facts
}: {
  locale: string;
  propertyId?: string;
  facts: { title: string; description: string; city: string; category: string; price: number; currency: 'MAD' | 'AED'; surface: number; bedrooms?: number };
}) {
  const fr = locale !== 'en' && locale !== 'ar';
  const [draft, setDraft] = useState<CopyDraft | null>(null);
  const [message, setMessage] = useState('');

  async function generate() {
    const res = await authedFetch('/api/workspace/listings/copy', {
      method: 'POST',
      body: JSON.stringify({ propertyId, ...facts })
    });
    if (!res?.ok) {
      setMessage(fr ? 'Génération impossible.' : 'Could not generate.');
      return;
    }
    const body = await res.json();
    setDraft(body.copy);
    setMessage(fr ? 'Relisez les trois langues avant d’enregistrer.' : 'Review the three languages before saving.');
  }

  async function approve() {
    if (!draft || !propertyId) return;
    const res = await authedFetch('/api/workspace/listings/copy', {
      method: 'PATCH',
      body: JSON.stringify({ propertyId, ...draft })
    });
    setMessage(res?.ok ? (fr ? 'Textes enregistrés.' : 'Copy saved.') : fr ? 'Enregistrement impossible.' : 'Could not save.');
  }

  return (
    <div className="mt-3 rounded-2xl border border-[#E7E3DC] p-3">
      <button type="button" onClick={() => void generate()} className="rounded-full border border-[#111111] px-3 py-1 text-xs font-semibold">
        {fr ? 'Générer et traduire FR/EN/AR' : 'Generate and translate FR/EN/AR'}
      </button>
      {draft ? (
        <div className="mt-3 grid gap-2">
          {(['fr', 'en', 'ar'] as const).map((lang) => (
            <label key={lang} className="text-xs">
              {lang.toUpperCase()}
              <input
                className="mt-1 w-full rounded-xl border border-[#E7E3DC] px-2 py-1"
                value={draft[`title_${lang}`]}
                onChange={(event) => setDraft({ ...draft, [`title_${lang}`]: event.target.value })}
              />
              <textarea
                className="mt-1 w-full rounded-xl border border-[#E7E3DC] px-2 py-1"
                rows={3}
                value={draft[`description_${lang}`]}
                onChange={(event) => setDraft({ ...draft, [`description_${lang}`]: event.target.value })}
              />
            </label>
          ))}
          {propertyId ? (
            <button type="button" onClick={() => void approve()} className="rounded-full bg-[#111111] px-3 py-1 text-xs font-semibold text-white">
              {fr ? 'Valider après relecture' : 'Approve after review'}
            </button>
          ) : null}
        </div>
      ) : null}
      {message ? <p className="mt-2 text-xs text-[#5C5852]">{message}</p> : null}
    </div>
  );
}
