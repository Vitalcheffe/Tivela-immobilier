'use client';

import { useEffect, useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import { Search } from 'lucide-react';
import { CITIES } from '@/lib/constants';
import type { Neighborhood } from '@/lib/types';

type Tab = 'buy' | 'offplan' | 'invest' | 'rent';

export function Hero({ neighborhoods }: { neighborhoods: Pick<Neighborhood, 'slug' | 'city' | 'name_fr' | 'name_en' | 'name_ar'>[] }) {
  const t = useTranslations('hero');
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  const router = useRouter();
  const [tab, setTab] = useState<Tab>('buy');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduceMotion(mq.matches);
    const onChange = () => setReduceMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    const cities = CITIES.map((c) => ({
      type: 'city' as const,
      slug: c.slug,
      label: c[locale],
      city: c.slug
    }));
    const hoods = neighborhoods.map((n) => ({
      type: 'hood' as const,
      slug: n.slug,
      label: locale === 'ar' ? n.name_ar : locale === 'en' ? n.name_en : n.name_fr,
      city: n.city
    }));
    const all = [...cities, ...hoods];
    if (!q) return all.slice(0, 8);
    return all.filter((s) => s.label.toLowerCase().includes(q) || s.slug.includes(q)).slice(0, 8);
  }, [query, neighborhoods, locale]);

  function go(extra?: { city?: string; hood?: string }) {
    const params = new URLSearchParams();
    if (tab === 'buy') params.set('intent', 'sale');
    if (tab === 'offplan') params.set('intent', 'off_plan');
    if (tab === 'invest') {
      params.set('intent', 'off_plan');
      params.set('city', extra?.city || 'dubai');
    }
    if (tab === 'rent') params.set('intent', 'rent');
    if (extra?.city && tab !== 'invest') params.set('city', extra.city);
    if (extra?.hood) params.set('hood', extra.hood);
    if (query && !extra) params.set('q', query);
    router.push(`/collection?${params.toString()}`);
  }

  return (
    <section className="relative z-20 min-h-[78vh] md:min-h-[84vh] flex items-end overflow-visible">
      <div className="absolute inset-0 overflow-hidden">
        {reduceMotion ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src="/media/hero/poster.jpg" alt="" className="h-full w-full object-cover" />
        ) : (
          <video
            className="h-full w-full object-cover"
            autoPlay
            muted
            loop
            playsInline
            poster="/media/hero/poster.jpg"
            preload="metadata"
          >
            <source src="/media/hero/architecture.mp4" type="video/mp4" />
          </video>
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-ink/45 via-ink/35 to-ink/70" />
      </div>

      <div className="relative z-10 w-full max-w-site mx-auto px-4 md:px-6 pb-10 md:pb-16 pt-24">
        <p className="text-white/80 text-sm font-semibold tracking-wide mb-3">{t('eyebrow')}</p>
        <h1 className="font-display text-4xl md:text-6xl font-bold text-white max-w-3xl leading-[1.05]">{t('title')}</h1>
        <p className="mt-4 text-white/85 text-base md:text-lg max-w-2xl">{t('subtitle')}</p>

        <div className="relative z-30 mt-8 bg-white rounded-2xl shadow-search p-3 md:p-4">
          <div className="flex gap-1 overflow-x-auto no-scrollbar mb-3">
            {([
              ['buy', t('tab_buy')],
              ['offplan', t('tab_offplan')],
              ['invest', t('tab_invest')],
              ['rent', t('tab_rent')]
            ] as const).map(([id, label]) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap ${tab === id ? 'bg-brand text-white' : 'text-ink hover:bg-surface'}`}
              >
                {label}
              </button>
            ))}
          </div>

          <form
            className="relative flex flex-col md:flex-row gap-2"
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
                placeholder={t('search_placeholder')}
                className="input !ps-10 !py-3"
                aria-autocomplete="list"
              />
              {open && suggestions.length > 0 ? (
                <ul className="absolute z-40 bottom-full mb-1 w-full bg-white border border-line rounded-xl shadow-lift max-h-72 overflow-auto">
                  {suggestions.map((s) => (
                    <li key={`${s.type}-${s.slug}`}>
                      <button
                        type="button"
                        className="w-full text-start px-4 py-2.5 text-sm hover:bg-surface"
                        onClick={() => {
                          setQuery(s.label);
                          setOpen(false);
                          go(s.type === 'city' ? { city: s.city } : { city: s.city, hood: s.slug });
                        }}
                      >
                        <span className="font-medium">{s.label}</span>
                        <span className="ms-2 text-xs text-muted">{s.type === 'city' ? t('suggest_city') : t('suggest_hood')}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
            <button type="submit" className="btn-primary !px-6">
              {t('search_cta')}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
