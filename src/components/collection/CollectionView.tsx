'use client';

import { useEffect, useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import dynamic from 'next/dynamic';
import { useSearchParams } from 'next/navigation';
import { LayoutGrid, Map as MapIcon } from 'lucide-react';
import { PropertyCard } from './PropertyCard';
import { EmptySearchScene } from '@/components/illustrations/Scenes';
import { CITIES } from '@/lib/constants';
import { listingIntentOf } from '@/lib/property';
import { useCurrency } from '@/components/providers/CurrencyProvider';
import { useFavorites } from '@/components/providers/FavoritesProvider';
import type { ListingIntent, Property } from '@/lib/types';

const CollectionMap = dynamic(() => import('./CollectionMap').then((m) => m.CollectionMap), {
  ssr: false,
  loading: () => <div className="h-full w-full bg-surface animate-pulse" />
});

type SortKey = 'featured' | 'price_asc' | 'price_desc' | 'yield_desc';

export function CollectionView({
  properties,
  neighborhoods
}: {
  properties: Property[];
  neighborhoods: { slug: string; city: string; name_fr: string; name_en: string; name_ar: string }[];
}) {
  const t = useTranslations('collection');
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  const searchParams = useSearchParams();
  const { convertTo, code } = useCurrency();
  const { ids, compare } = useFavorites();

  const [city, setCity] = useState(searchParams.get('city') ?? '');
  const [hood, setHood] = useState(searchParams.get('hood') ?? '');
  const [intent, setIntent] = useState(searchParams.get('intent') ?? '');
  const [category, setCategory] = useState(searchParams.get('category') ?? '');
  const [beds, setBeds] = useState(0);
  const [budget, setBudget] = useState(0);
  const [yield_, setYield] = useState(0);
  const [q, setQ] = useState(searchParams.get('q') ?? '');
  const [savedOnly, setSavedOnly] = useState(searchParams.get('saved') === '1');
  const [sort, setSort] = useState<SortKey>('featured');
  const [mobileView, setMobileView] = useState<'list' | 'map'>('list');
  const [active, setActive] = useState<string | null>(null);
  const [wide, setWide] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const sync = () => setWide(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    setCity(searchParams.get('city') ?? '');
    setHood(searchParams.get('hood') ?? '');
    setIntent(searchParams.get('intent') ?? '');
    setQ(searchParams.get('q') ?? '');
    setSavedOnly(searchParams.get('saved') === '1');
  }, [searchParams]);

  const hoods = neighborhoods.filter((n) => !city || n.city === city);
  const budgetMax = code === 'AED' ? 50_000_000 : code === 'MAD' ? 50_000_000 : 8_000_000;

  const filtered = useMemo(() => {
    return properties.filter((p) => {
      if (savedOnly && !ids.includes(p.slug)) return false;
      if (city && p.city !== city) return false;
      if (hood && p.neighborhood_slug !== hood) return false;
      if (intent && listingIntentOf(p) !== (intent as ListingIntent) && !(intent === 'sale' && listingIntentOf(p) === 'off_plan')) {
        if (!(intent === 'sale' && listingIntentOf(p) !== 'rent')) return false;
      }
      if (intent === 'sale' && listingIntentOf(p) === 'rent') return false;
      if (category && p.category !== category) return false;
      if (beds > 0 && (p.bedrooms_max ?? 0) < beds) return false;
      if (budget > 0 && convertTo(p.base_price, p.currency) > budget) return false;
      if (yield_ > 0 && p.estimated_yield < yield_) return false;
      if (q) {
        const hay = `${p.title_fr} ${p.title_en} ${p.title_ar} ${p.city} ${p.neighborhood_slug}`.toLowerCase();
        if (!hay.includes(q.toLowerCase())) return false;
      }
      return true;
    });
  }, [properties, savedOnly, ids, city, hood, intent, category, beds, budget, yield_, q, convertTo]);

  const sorted = useMemo(() => {
    const arr = [...filtered];
    switch (sort) {
      case 'price_asc':
        arr.sort((a, b) => convertTo(a.base_price, a.currency) - convertTo(b.base_price, b.currency));
        break;
      case 'price_desc':
        arr.sort((a, b) => convertTo(b.base_price, b.currency) - convertTo(a.base_price, a.currency));
        break;
      case 'yield_desc':
        arr.sort((a, b) => b.estimated_yield - a.estimated_yield);
        break;
      default:
        arr.sort((a, b) => Number(b.featured) - Number(a.featured));
    }
    return arr;
  }, [filtered, sort, convertTo]);

  const compared = properties.filter((p) => compare.includes(p.slug));

  return (
    <div className="bg-canvas">
      <div className="sticky top-16 z-40 bg-white border-b border-line">
        <div className="max-w-[1600px] mx-auto px-4 py-3 flex items-center gap-2 overflow-x-auto lg:flex-wrap no-scrollbar">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('search')} className="input !w-44 !py-2 text-sm shrink-0" />
          <select value={intent} onChange={(e) => setIntent(e.target.value)} className="input !w-auto !py-2 text-sm shrink-0">
            <option value="">{t('filter_intent')}</option>
            <option value="sale">{t('intent_sale')}</option>
            <option value="off_plan">{t('intent_offplan')}</option>
            <option value="rent">{t('intent_rent')}</option>
          </select>
          <select value={city} onChange={(e) => { setCity(e.target.value); setHood(''); }} className="input !w-auto !py-2 text-sm shrink-0">
            <option value="">{t('filter_city')}</option>
            {CITIES.map((c) => (
              <option key={c.slug} value={c.slug}>{c[locale]}</option>
            ))}
          </select>
          <select value={hood} onChange={(e) => setHood(e.target.value)} className="input !w-auto !py-2 text-sm shrink-0 max-w-44">
            <option value="">{t('filter_hood')}</option>
            {hoods.map((n) => (
              <option key={n.slug} value={n.slug}>{locale === 'ar' ? n.name_ar : locale === 'en' ? n.name_en : n.name_fr}</option>
            ))}
          </select>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="input !w-auto !py-2 text-sm shrink-0">
            <option value="">{t('filter_category')}</option>
            <option value="off_plan">Off-plan</option>
            <option value="villa">Villa</option>
            <option value="penthouse">Penthouse</option>
            <option value="terrain">{locale === 'en' ? 'Land' : locale === 'ar' ? 'أرض' : 'Terrain'}</option>
          </select>
          <select value={beds} onChange={(e) => setBeds(Number(e.target.value))} className="input !w-auto !py-2 text-sm shrink-0">
            <option value={0}>{t('filter_beds')}</option>
            <option value={1}>1+</option>
            <option value={2}>2+</option>
            <option value={3}>3+</option>
            <option value={4}>4+</option>
          </select>
          <label className="flex items-center gap-2 shrink-0 text-xs text-muted">
            {t('filter_budget')}
            <input type="range" min={0} max={budgetMax} step={budgetMax / 40} value={budget} onChange={(e) => setBudget(Number(e.target.value))} className="w-24 accent-brand" />
            <span className="tabular-nums w-16">{budget === 0 ? '—' : `${Math.round(budget / 1_000_000)}M`}</span>
          </label>
          <label className="flex items-center gap-2 shrink-0 text-xs text-muted">
            {t('filter_yield')}
            <input type="range" min={0} max={7} step={0.5} value={yield_} onChange={(e) => setYield(Number(e.target.value))} className="w-20 accent-brand" />
            <span className="tabular-nums w-10">{yield_ === 0 ? '—' : `${yield_}%`}</span>
          </label>
          <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} className="input !w-auto !py-2 text-sm shrink-0">
            <option value="featured">{t('sort_featured')}</option>
            <option value="price_asc">{t('sort_price_asc')}</option>
            <option value="price_desc">{t('sort_price_desc')}</option>
            <option value="yield_desc">{t('sort_yield')}</option>
          </select>
          <button type="button" onClick={() => setSavedOnly((v) => !v)} className={`text-xs font-semibold shrink-0 ${savedOnly ? 'text-brand' : 'text-muted'}`}>
            {t('saved_only')}
          </button>
        </div>
      </div>

      <div className="lg:hidden sticky top-[7.25rem] z-30 bg-white border-b border-line px-4 py-2 flex gap-2">
        <button onClick={() => setMobileView('list')} className={`flex-1 btn ${mobileView === 'list' ? 'btn-primary' : 'btn-secondary'} !py-2`}>
          <LayoutGrid size={14} /> {t('viewList')}
        </button>
        <button onClick={() => setMobileView('map')} className={`flex-1 btn ${mobileView === 'map' ? 'btn-primary' : 'btn-secondary'} !py-2`}>
          <MapIcon size={14} /> {t('viewMap')}
        </button>
      </div>

      <div className="max-w-[1600px] mx-auto lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(380px,46%)] lg:h-[calc(100vh-8.5rem)] overflow-x-hidden">
        <div className={`overflow-y-auto px-4 py-5 min-h-0 ${mobileView === 'map' ? 'hidden lg:block' : ''}`}>
          <p className="text-sm text-muted mb-4">{t('results', { count: sorted.length })}</p>
          {sorted.length === 0 ? (
            <div className="card p-8 text-center">
              <EmptySearchScene className="w-56 mx-auto" />
              <p className="mt-4 text-sm text-muted">{t('empty')}</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {sorted.map((p) => (
                <PropertyCard key={p.id} property={p} active={active === p.slug} onHover={setActive} />
              ))}
            </div>
          )}

          {compared.length > 0 ? (
            <div className="mt-8 card p-4">
              <p className="font-semibold mb-3">{t('compare_title')}</p>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-start text-muted">
                      <th className="py-2 pe-3">{t('compare_name')}</th>
                      <th className="py-2 pe-3">{t('compare_price')}</th>
                      <th className="py-2 pe-3">{t('compare_yield')}</th>
                      <th className="py-2">{t('compare_area')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {compared.map((p) => (
                      <tr key={p.id} className="border-t border-line">
                        <td className="py-2 pe-3 font-medium">{locale === 'ar' ? p.title_ar : locale === 'en' ? p.title_en : p.title_fr}</td>
                        <td className="py-2 pe-3 tabular-nums">{Math.round(convertTo(p.base_price, p.currency)).toLocaleString()} {code}</td>
                        <td className="py-2 pe-3 tabular-nums">{p.estimated_yield.toFixed(1)}%</td>
                        <td className="py-2 tabular-nums">{p.surface_min}–{p.surface_max} m²</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : null}
        </div>

        <div className={`border-s border-line min-h-0 ${mobileView === 'list' ? 'hidden lg:block' : 'block h-[70vh]'} lg:h-full`}>
          {wide || mobileView === 'map' ? (
            <CollectionMap properties={sorted} activeSlug={active} onSelect={setActive} />
          ) : (
            <div className="h-full w-full bg-surface" />
          )}
        </div>
      </div>
    </div>
  );
}
