'use client';

import { useMemo, useState, useEffect } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import dynamic from 'next/dynamic';
import { useSearchParams } from 'next/navigation';
import { LayoutGrid, Map as MapIcon } from 'lucide-react';
import { PropertyCard } from './PropertyCard';
import { Reveal } from '@/components/providers/Reveal';
import { CITIES, CATEGORY_LABELS } from '@/lib/constants';
import { useCurrency } from '@/components/providers/CurrencyProvider';
import type { Property, PropertyCategory } from '@/lib/types';

// Leaflet accède à `window` — chargé côté client uniquement.
const CollectionMap = dynamic(() => import('./CollectionMap').then((m) => m.CollectionMap), {
  ssr: false,
  loading: () => <div className="h-full w-full bg-charcoal animate-pulse" />
});

type SortKey = 'featured' | 'price_asc' | 'price_desc' | 'yield_desc';

export function CollectionView({ properties, neighborhoods }: { properties: Property[]; neighborhoods: { slug: string; city: string; name_fr: string; name_en: string; name_ar: string }[] }) {
  const t = useTranslations('collection');
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  const searchParams = useSearchParams();
  const { convertTo } = useCurrency();

  const [country, setCountry] = useState(searchParams.get('country') ?? '');
  const [city, setCity] = useState(searchParams.get('city') ?? '');
  const [hood, setHood] = useState('');
  const [category, setCategory] = useState(searchParams.get('category') ?? '');
  const [budget, setBudget] = useState(0); // en MAD, 0 = illimité
  const [yield_, setYield] = useState(0);
  const [sort, setSort] = useState<SortKey>('featured');
  const [view, setView] = useState<'grid' | 'map'>('grid');
  const [visible, setVisible] = useState(9);

  useEffect(() => setVisible(9), [country, city, hood, category, budget, yield_, sort]);

  const cities = CITIES.filter((c) => !country || c.country === country);
  const hoods = neighborhoods.filter((n) => !city || n.city === city);

  const filtered = useMemo(() => {
    return properties.filter((p) => {
      if (country && p.city && CITIES.find((c) => c.slug === p.city)?.country !== country) return false;
      if (city && p.city !== city) return false;
      if (hood && p.neighborhood_slug !== hood) return false;
      if (category && p.category !== category) return false;
      if (budget > 0) {
        const priceMad = convertTo(p.base_price, p.currency);
        if (priceMad > budget) return false;
      }
      if (yield_ > 0 && p.estimated_yield < yield_) return false;
      return true;
    });
  }, [properties, country, city, hood, category, budget, yield_, convertTo]);

  const sorted = useMemo(() => {
    const arr = [...filtered];
    switch (sort) {
      case 'price_asc': arr.sort((a, b) => convertTo(a.base_price, a.currency) - convertTo(b.base_price, b.currency)); break;
      case 'price_desc': arr.sort((a, b) => convertTo(b.base_price, b.currency) - convertTo(a.base_price, a.currency)); break;
      case 'yield_desc': arr.sort((a, b) => b.estimated_yield - a.estimated_yield); break;
      default: arr.sort((a, b) => Number(b.featured) - Number(a.featured));
    }
    return arr;
  }, [filtered, sort, convertTo]);

  const reset = () => {
    setCountry(''); setCity(''); setHood(''); setCategory(''); setBudget(0); setYield(0); setSort('featured');
  };

  return (
    <div>
      {/* ———— Barre de filtres ———— */}
      <div className="sticky top-16 md:top-[74px] z-40 bg-obsidian/92 backdrop-blur-md border-y border-limestone/10">
        <div className="max-w-editorial mx-auto px-5 md:px-8 py-3.5 flex items-center gap-2.5 overflow-x-auto no-scrollbar">
          <select value={country} onChange={(e) => { setCountry(e.target.value); setCity(''); setHood(''); }} className="input-dark !w-auto !py-2 text-[12.5px] shrink-0" aria-label={t('filter_country')}>
            <option value="">{t('filter_country')} · —</option>
            <option value="MA" className="bg-charcoal">Maroc</option>
            <option value="AE" className="bg-charcoal">Dubaï</option>
          </select>

          <select value={city} onChange={(e) => { setCity(e.target.value); setHood(''); }} className="input-dark !w-auto !py-2 text-[12.5px] shrink-0" aria-label={t('filter_city')}>
            <option value="">{t('filter_city')} · —</option>
            {cities.map((c) => (
              <option key={c.slug} value={c.slug} className="bg-charcoal">{locale === 'ar' ? c.ar : locale === 'en' ? c.en : c.fr}</option>
            ))}
          </select>

          <select value={hood} onChange={(e) => setHood(e.target.value)} className="input-dark !w-auto !py-2 text-[12.5px] shrink-0 max-w-44" aria-label={t('filter_hood')}>
            <option value="">{t('filter_hood')} · —</option>
            {hoods.map((n) => (
              <option key={n.slug} value={n.slug} className="bg-charcoal">{locale === 'ar' ? n.name_ar : locale === 'en' ? n.name_en : n.name_fr}</option>
            ))}
          </select>

          <select value={category} onChange={(e) => setCategory(e.target.value)} className="input-dark !w-auto !py-2 text-[12.5px] shrink-0" aria-label={t('filter_category')}>
            <option value="">{t('filter_category')} · —</option>
            {(Object.keys(CATEGORY_LABELS) as PropertyCategory[]).map((c) => (
              <option key={c} value={c} className="bg-charcoal">{CATEGORY_LABELS[c][locale]}</option>
            ))}
          </select>

          <label className="flex items-center gap-2.5 shrink-0 text-[12px] text-slate">
            <span className="whitespace-nowrap">{t('filter_budget')}</span>
            <input
              type="range" min={0} max={40_000_000} step={1_000_000}
              value={budget}
              onChange={(e) => setBudget(Number(e.target.value))}
              className="w-28 accent-[#B89B5E]"
            />
            <span className="tabular-nums text-alabaster/80 w-20">
              {budget === 0 ? '—' : `${Math.round(convertTo(budget, 'MAD') / 1_000_000)} M`}
            </span>
          </label>

          <label className="flex items-center gap-2.5 shrink-0 text-[12px] text-slate">
            <span className="whitespace-nowrap">{t('filter_yield')}</span>
            <input
              type="range" min={0} max={7} step={0.5}
              value={yield_}
              onChange={(e) => setYield(Number(e.target.value))}
              className="w-20 accent-[#B89B5E]"
            />
            <span className="tabular-nums text-alabaster/80 w-10">{yield_ === 0 ? '—' : `${yield_}%`}</span>
          </label>

          <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className="input-dark !w-auto !py-2 text-[12.5px] shrink-0" aria-label="Trier">
            <option value="featured" className="bg-charcoal">★</option>
            <option value="price_asc" className="bg-charcoal">€↑</option>
            <option value="price_desc" className="bg-charcoal">€↓</option>
            <option value="yield_desc" className="bg-charcoal">%↓</option>
          </select>

          {(country || city || hood || category || budget > 0 || yield_ > 0) ? (
            <button onClick={reset} className="text-[11.5px] text-brass link-quiet shrink-0">{t('filter_reset')}</button>
          ) : null}

          <div className="ms-auto flex rounded-[3px] border border-limestone/15 overflow-hidden shrink-0">
            <button
              onClick={() => setView('grid')}
              className={`px-3 py-1.5 flex items-center gap-1.5 text-[11px] ${view === 'grid' ? 'bg-brass text-obsidian' : 'text-slate hover:text-alabaster'}`}
            >
              <LayoutGrid size={13} /> <span className="hidden sm:inline">{t('viewGrid')}</span>
            </button>
            <button
              onClick={() => setView('map')}
              className={`px-3 py-1.5 flex items-center gap-1.5 text-[11px] ${view === 'map' ? 'bg-brass text-obsidian' : 'text-slate hover:text-alabaster'}`}
            >
              <MapIcon size={13} /> <span className="hidden sm:inline">{t('viewMap')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* ———— Résultats ———— */}
      <div className="max-w-editorial mx-auto px-5 md:px-8 py-10 md:py-14">
        <p className="text-[11.5px] uppercase tracking-[0.2em] text-slate mb-8">{t('results', { count: sorted.length })}</p>

        {sorted.length === 0 ? (
          <div className="rounded-[4px] border border-limestone/12 bg-charcoal p-12 text-center">
            <p className="text-alabaster/70 text-[15px]">{t('empty')}</p>
          </div>
        ) : view === 'grid' ? (
          <>
            <div className="grid gap-6 md:gap-8 md:grid-cols-2 lg:grid-cols-3">
              {sorted.slice(0, visible).map((p, i) => (
                <Reveal key={p.id} delay={(i % 3) * 0.06}>
                  <PropertyCard property={p} />
                </Reveal>
              ))}
            </div>
            {visible < sorted.length ? (
              <div className="mt-12 text-center">
                <button onClick={() => setVisible((v) => v + 9)} className="btn-ghost-dark">
                  {locale === 'ar' ? 'المزيد' : locale === 'en' ? 'Show more' : 'Afficher plus'}
                </button>
              </div>
            ) : null}
          </>
        ) : (
          <div className="rounded-[4px] overflow-hidden border border-limestone/12 h-[70vh] min-h-[480px]">
            <CollectionMap properties={sorted} />
          </div>
        )}
      </div>
    </div>
  );
}
