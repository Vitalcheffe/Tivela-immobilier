'use client';

import { useMemo, useState } from 'react';
import { useLocale } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import { Search } from 'lucide-react';
import { CITIES } from '@/lib/constants';
import type { Neighborhood } from '@/lib/types';

const COPY = {
  fr: {
    eyebrow: 'Maroc ↔ Dubaï',
    title: 'La place de marché où vendeurs, agents et acheteurs se rencontrent.',
    subtitle: 'Publiez un bien, recevez des propositions d’agents indépendants, ou explorez le catalogue avec plans et estimation.',
    placeholder: 'Ville, quartier ou programme',
    cta: 'Rechercher',
    sell: 'Vendre un bien',
    browse: 'Voir le catalogue'
  },
  en: {
    eyebrow: 'Morocco ↔ Dubai',
    title: 'The marketplace where sellers, agents and buyers meet.',
    subtitle: 'List a property, receive pitches from independent agents, or browse the catalog with plans and estimates.',
    placeholder: 'City, neighborhood or program',
    cta: 'Search',
    sell: 'Sell a property',
    browse: 'Browse the catalog'
  },
  ar: {
    eyebrow: 'المغرب ↔ دبي',
    title: 'السوق حيث يلتقي البائعون والوكلاء والمشترون.',
    subtitle: 'انشر عقاراً، واستقبل عروض وكلاء مستقلين، أو تصفح الكتالوج مع المخططات والتقدير.',
    placeholder: 'مدينة أو حي أو برنامج',
    cta: 'بحث',
    sell: 'بيع عقار',
    browse: 'عرض الكتالوج'
  }
};

export function Hero({ neighborhoods }: { neighborhoods: Pick<Neighborhood, 'slug' | 'city' | 'name_fr' | 'name_en' | 'name_ar'>[] }) {
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  const router = useRouter();
  const t = COPY[locale];
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    const cities = CITIES.map((c) => ({ slug: c.slug, label: c[locale], city: c.slug, hood: '' }));
    const hoods = neighborhoods.map((n) => ({
      slug: n.slug,
      label: locale === 'ar' ? n.name_ar : locale === 'en' ? n.name_en : n.name_fr,
      city: n.city,
      hood: n.slug
    }));
    const all = [...cities, ...hoods];
    if (!q) return all.slice(0, 7);
    return all.filter((s) => s.label.toLowerCase().includes(q) || s.slug.includes(q)).slice(0, 7);
  }, [query, neighborhoods, locale]);

  function go(city?: string, hood?: string) {
    const params = new URLSearchParams();
    if (city) params.set('city', city);
    if (hood) params.set('hood', hood);
    if (query && !city) params.set('q', query);
    router.push(`/collection?${params.toString()}`);
  }

  return (
    <section className="relative min-h-[78vh] overflow-hidden">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/media/editorial/hero.jpg" alt="" className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/20 to-black/10" />
      <div className="relative mx-auto flex min-h-[78vh] max-w-[1440px] flex-col justify-end px-4 pb-14 pt-28 md:px-8">
        <p className="text-sm font-medium tracking-wide text-white/80">{t.eyebrow}</p>
        <h1 className="mt-3 max-w-3xl text-4xl font-semibold leading-[1.05] tracking-tight text-white md:text-6xl">{t.title}</h1>
        <p className="mt-4 max-w-2xl text-base text-white/85 md:text-lg">{t.subtitle}</p>
        <form
          className="relative mt-8 flex max-w-3xl flex-col gap-2 rounded-2xl bg-white p-2 shadow-search md:flex-row"
          onSubmit={(e) => {
            e.preventDefault();
            go();
          }}
        >
          <div className="relative flex-1">
            <Search size={16} className="absolute start-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setOpen(true);
              }}
              onFocus={() => setOpen(true)}
              placeholder={t.placeholder}
              className="input !border-0 !ps-10 !py-3"
            />
            {open && suggestions.length > 0 ? (
              <ul className="absolute bottom-full z-20 mb-2 max-h-72 w-full overflow-auto rounded-xl border border-line bg-white shadow-lift">
                {suggestions.map((s) => (
                  <li key={`${s.city}-${s.slug}`}>
                    <button
                      type="button"
                      className="w-full px-4 py-2.5 text-start text-sm hover:bg-surface"
                      onClick={() => {
                        setQuery(s.label);
                        setOpen(false);
                        go(s.city, s.hood || undefined);
                      }}
                    >
                      {s.label}
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          <button type="submit" className="btn-primary !px-6">{t.cta}</button>
        </form>
        <div className="mt-5 flex gap-3">
          <a href={`/${locale}/sell`} className="btn-secondary !bg-white/95">{t.sell}</a>
          <a href={`/${locale}/collection`} className="btn !text-white">{t.browse}</a>
        </div>
      </div>
    </section>
  );
}
