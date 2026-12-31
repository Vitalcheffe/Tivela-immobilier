'use client';

import { useEffect, useState } from 'react';
import { Link } from '@/i18n/navigation';

interface RecoListing {
  slug: string;
  city: string;
  base_price: number;
  currency: string;
  title_fr: string;
  title_en: string;
  title_ar: string;
}

const COPY = {
  fr: { title: 'Pour vous', lead: 'Sélection à partir de vos favoris, vues et recherches. Uniquement des biens publiés.', empty: 'Ajoutez un favori ou ouvrez une annonce pour voir une sélection réelle.' },
  en: { title: 'For you', lead: 'A selection from your saves, views and searches. Published listings only.', empty: 'Save a home or open a listing to see a real selection.' },
  ar: { title: 'لكم', lead: 'اختيار من مفضلاتكم ومشاهداتكم وبحوثكم. عقارات منشورة فقط.', empty: 'أضيفوا عقاراً أو افتحوا إعلاناً لرؤية اختيار حقيقي.' }
} as const;

export function HomeRecommendations({ locale }: { locale: 'fr' | 'en' | 'ar' }) {
  const copy = COPY[locale];
  const [listings, setListings] = useState<RecoListing[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const favorites = JSON.parse(window.localStorage.getItem('tivela-favorites') || '[]') as string[];
    const viewed = JSON.parse(window.localStorage.getItem('tivela-viewed') || '[]') as string[];
    const query = window.localStorage.getItem('tivela-last-search') || undefined;
    void fetch('/api/recommendations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ favorites, viewed, query })
    })
      .then((res) => res.json())
      .then((body) => setListings(Array.isArray(body.listings) ? body.listings : []))
      .catch(() => setListings([]))
      .finally(() => setReady(true));
  }, []);

  if (!ready) return null;

  return (
    <section className="mx-auto max-w-[1180px] px-4 py-10 md:px-8">
      <h2 className="font-display text-3xl tracking-tight">{copy.title}</h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-[#5C5852]">{copy.lead}</p>
      {listings.length === 0 ? (
        <p className="mt-4 text-sm text-[#6B6B6B]">{copy.empty}</p>
      ) : (
        <ul className="mt-6 grid gap-3 md:grid-cols-3">
          {listings.map((item) => (
            <li key={item.slug} className="rounded-[24px] border border-[#E7E3DC] bg-white p-4">
              <p className="text-sm font-semibold">{locale === 'ar' ? item.title_ar : locale === 'en' ? item.title_en : item.title_fr}</p>
              <p className="mt-1 text-xs text-[#6B6B6B]">
                {item.city} · {item.base_price.toLocaleString(locale)} {item.currency}
              </p>
              <Link href={`/collection/${item.slug}`} className="mt-3 inline-flex text-xs font-semibold underline">
                {locale === 'en' ? 'Open' : locale === 'ar' ? 'فتح' : 'Ouvrir'}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
