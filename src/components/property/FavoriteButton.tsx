'use client';

import { useEffect, useState } from 'react';
import { readPrefs, writePrefs } from '@/components/layout/prefs';
import { authedFetch } from '@/lib/workspace-api';
import { trackListingEvent } from './TrackClick';

export function FavoriteButton({ slug, locale }: { slug: string; locale: string }) {
  const [saved, setSaved] = useState(false);
  const label = saved
    ? locale === 'en' ? 'Saved' : locale === 'ar' ? 'محفوظ' : 'Enregistré'
    : locale === 'en' ? 'Save' : locale === 'ar' ? 'حفظ' : 'Favori';

  useEffect(() => {
    setSaved(readPrefs().shortlist.includes(slug));
    void authedFetch('/api/favorites').then(async (res) => {
      if (!res?.ok) return;
      const body = await res.json();
      if (Array.isArray(body.favorites) && body.favorites.includes(slug)) setSaved(true);
    });
  }, [slug]);

  async function toggle() {
    const prefs = readPrefs();
    const next = saved ? prefs.shortlist.filter((item) => item !== slug) : [...prefs.shortlist, slug];
    writePrefs({ shortlist: next });
    setSaved(!saved);
    if (saved) await authedFetch(`/api/favorites?slug=${encodeURIComponent(slug)}`, { method: 'DELETE' });
    else {
      await authedFetch('/api/favorites', { method: 'POST', body: JSON.stringify({ slug }) });
      trackListingEvent('favorite', slug);
    }
  }

  return (
    <button type="button" onClick={() => void toggle()} className="border border-[#E7E3DC] bg-white px-4 py-2 text-sm font-semibold">
      {label}
    </button>
  );
}
