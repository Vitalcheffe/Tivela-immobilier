'use client';

import { useEffect, useState } from 'react';

type Poi = { id: string; name: string; kind: string };

export function NearbyPois({ lat, lng, locale }: { lat: number; lng: number; locale: 'fr' | 'en' | 'ar' }) {
  const [items, setItems] = useState<Poi[] | null>(null);
  const title = locale === 'en' ? 'Nearby places' : locale === 'ar' ? 'أماكن قريبة' : 'À proximité';
  const empty = locale === 'en' ? 'No nearby place is listed yet.' : locale === 'ar' ? 'لا مكان قريب مدرج بعد.' : 'Aucun lieu proche n’est encore listé.';

  useEffect(() => {
    let cancelled = false;
    void fetch(`/api/nearby?lat=${lat}&lng=${lng}`)
      .then((res) => (res.ok ? res.json() : { items: [] }))
      .then((body: { items?: Poi[] }) => {
        if (!cancelled) setItems(body.items ?? []);
      })
      .catch(() => {
        if (!cancelled) setItems([]);
      });
    return () => {
      cancelled = true;
    };
  }, [lat, lng]);

  return (
    <section className="py-8">
      <h2 className="font-display text-3xl font-semibold">{title}</h2>
      {items === null ? (
        <p className="mt-3 text-sm text-[#5C5852]">…</p>
      ) : items.length === 0 ? (
        <p className="mt-3 text-sm text-[#5C5852]">{empty}</p>
      ) : (
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {items.map((item) => (
            <li key={item.id} className="rounded-2xl border border-[#E7E3DC] bg-white px-4 py-3 text-sm">
              <span className="font-semibold">{item.name}</span>
              <span className="ms-2 text-[#5C5852]">{item.kind}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
