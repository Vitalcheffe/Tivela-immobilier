'use client';

import { useMemo, useState } from 'react';
import { useLocale } from 'next-intl';
import dynamic from 'next/dynamic';
import { useSearchParams } from 'next/navigation';
import { PropertyCard } from './PropertyCard';
import { listingIntentOf, lotSizeOf, yearBuiltOf } from '@/lib/property';
import { useCurrency } from '@/components/providers/CurrencyProvider';
import type { ListingIntent, Property, PropertyCategory } from '@/lib/types';

const CollectionMap = dynamic(() => import('./CollectionMap').then((m) => m.CollectionMap), {
  ssr: false,
  loading: () => <div className="h-full w-full bg-surface" />
});

const TYPES: { id: PropertyCategory | 'apartment'; label: Record<'fr' | 'en' | 'ar', string> }[] = [
  { id: 'villa', label: { fr: 'Villas', en: 'Houses', ar: 'فلل' } },
  { id: 'apartment', label: { fr: 'Appartements', en: 'Apartments', ar: 'شقق' } },
  { id: 'off_plan', label: { fr: 'Off-plan', en: 'Off-plan', ar: 'على الخارطة' } },
  { id: 'terrain', label: { fr: 'Terrains', en: 'Land', ar: 'أراضٍ' } },
  { id: 'penthouse', label: { fr: 'Penthouses', en: 'Penthouses', ar: 'بنتهاوس' } }
];

export function CollectionView({ properties }: { properties: Property[]; neighborhoods?: unknown }) {
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  const searchParams = useSearchParams();
  const { convertTo, code } = useCurrency();
  const [intent, setIntent] = useState<ListingIntent | ''>((searchParams.get('intent') as ListingIntent) || '');
  const [types, setTypes] = useState<string[]>(searchParams.get('category') ? [searchParams.get('category') as string] : []);
  const [q] = useState(searchParams.get('q') ?? '');
  const [city] = useState(searchParams.get('city') ?? '');
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(0);
  const [minArea, setMinArea] = useState(0);
  const [maxArea, setMaxArea] = useState(0);
  const [minLot, setMinLot] = useState(0);
  const [minYear, setMinYear] = useState(0);
  const [mapOpen, setMapOpen] = useState(false);
  const [mapMarket, setMapMarket] = useState<'all' | 'ma' | 'ae'>('all');

  const prices = properties.map((p) => convertTo(p.base_price, p.currency));
  const ceiling = Math.max(...prices, 1);
  const buckets = useMemo(() => {
    const bins = Array.from({ length: 16 }, () => 0);
    for (const price of prices) {
      const i = Math.min(15, Math.floor((price / ceiling) * 16));
      bins[i] += 1;
    }
    return bins;
  }, [prices, ceiling]);
  const peak = Math.max(...buckets, 1);

  const filtered = properties.filter((p) => {
    const price = convertTo(p.base_price, p.currency);
    if (city && p.city !== city) return false;
    if (intent && listingIntentOf(p) !== intent && !(intent === 'sale' && listingIntentOf(p) !== 'rent')) return false;
    if (intent === 'sale' && listingIntentOf(p) === 'rent') return false;
    if (types.length) {
      const ok = types.some((type) => (type === 'apartment' ? p.category === 'penthouse' || p.category === 'off_plan' : p.category === type));
      if (!ok) return false;
    }
    if (minPrice && price < minPrice) return false;
    if (maxPrice && price > maxPrice) return false;
    if (minArea && p.surface_max < minArea) return false;
    if (maxArea && p.surface_min > maxArea) return false;
    if (minLot && lotSizeOf(p) < minLot) return false;
    if (minYear && yearBuiltOf(p) < minYear) return false;
    if (q) {
      const hay = `${p.title_fr} ${p.title_en} ${p.city} ${p.neighborhood_slug}`.toLowerCase();
      if (!hay.includes(q.toLowerCase()) && q.toLowerCase() !== 'commercial') return false;
      if (q.toLowerCase() === 'commercial' && p.category !== 'penthouse') return false;
    }
    return true;
  });

  function toggleType(id: string) {
    setTypes((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  const mapProperties = filtered.filter((p) => mapMarket === 'all' || (mapMarket === 'ae' ? p.city === 'dubai' : p.city !== 'dubai'));

  return (
    <div className="mx-auto max-w-[1180px] px-4 py-8 md:px-8">
      <div className="mb-8">
        <span className="pill-mint">{locale === 'en' ? 'Collection' : locale === 'ar' ? 'المجموعة' : 'Collection'}</span>
        <h1 className="mt-4 font-display text-4xl font-semibold tracking-tight md:text-5xl">
          {locale === 'ar' ? <>عقارات <em className="font-editorial">مختارة</em></> : locale === 'en' ? <>Curated <em className="font-editorial">homes</em></> : <>Biens <em className="font-editorial">sélectionnés</em></>}
        </h1>
      </div>
    <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
      <aside className="space-y-7 rounded-[28px] bg-white p-5 shadow-card">
        <div className="grid grid-cols-3 rounded-full bg-canvas p-1 text-sm">
          {([
            ['sale', locale === 'en' ? 'Buy' : locale === 'ar' ? 'شراء' : 'Acheter'],
            ['off_plan', 'Off-plan'],
            ['rent', locale === 'en' ? 'Rent' : locale === 'ar' ? 'كراء' : 'Louer']
          ] as const).map(([id, label]) => (
            <button key={id} type="button" onClick={() => setIntent(intent === id ? '' : id)} className={`rounded-full py-2 ${intent === id ? 'bg-ink text-white' : ''}`}>
              {label}
            </button>
          ))}
        </div>

        <div>
          <p className="mb-3 text-sm font-semibold">{locale === 'en' ? 'Real estate type' : locale === 'ar' ? 'نوع العقار' : 'Type de bien'}</p>
          <div className="space-y-2">
            {TYPES.map((type) => (
              <label key={type.id} className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={types.includes(type.id)} onChange={() => toggleType(type.id)} />
                {type.label[locale]}
              </label>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-3 text-sm font-semibold">{locale === 'en' ? 'Price range' : locale === 'ar' ? 'السعر' : 'Prix'}</p>
          <div className="flex h-16 items-end gap-1">
            {buckets.map((n, i) => (
              <span key={i} className="flex-1 rounded-sm bg-cobalt/80" style={{ height: `${Math.max(8, (n / peak) * 100)}%` }} />
            ))}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <input className="input" type="number" placeholder={`Min ${code}`} value={minPrice || ''} onChange={(e) => setMinPrice(Number(e.target.value))} />
            <input className="input" type="number" placeholder={`Max ${code}`} value={maxPrice || ''} onChange={(e) => setMaxPrice(Number(e.target.value))} />
          </div>
        </div>

        <div>
          <p className="mb-3 text-sm font-semibold">{locale === 'en' ? 'Floor area' : locale === 'ar' ? 'المساحة' : 'Surface'}</p>
          <div className="grid grid-cols-2 gap-2">
            <input className="input" type="number" placeholder="Min m²" value={minArea || ''} onChange={(e) => setMinArea(Number(e.target.value))} />
            <input className="input" type="number" placeholder="Max m²" value={maxArea || ''} onChange={(e) => setMaxArea(Number(e.target.value))} />
          </div>
        </div>

        <div>
          <p className="mb-3 text-sm font-semibold">{locale === 'en' ? 'Lot size' : locale === 'ar' ? 'الأرض' : 'Terrain'}</p>
          <input className="input" type="number" placeholder="Min m²" value={minLot || ''} onChange={(e) => setMinLot(Number(e.target.value))} />
        </div>

        <div>
          <p className="mb-3 text-sm font-semibold">{locale === 'en' ? 'Year built' : locale === 'ar' ? 'سنة البناء' : 'Année'}</p>
          <input className="input" type="number" placeholder="Min" value={minYear || ''} onChange={(e) => setMinYear(Number(e.target.value))} />
        </div>
      </aside>

      <section>
        <div className="relative mb-6 h-52 overflow-hidden rounded-[28px] bg-white shadow-card">
          {mapOpen ? null : (
            <div className="absolute inset-0">
              <CollectionMap properties={filtered} compact />
            </div>
          )}
          <button type="button" onClick={() => setMapOpen(true)} className="absolute start-4 top-4 z-10 rounded-full bg-ink px-3 py-2 text-xs font-semibold text-white">
            {locale === 'en' ? 'Show on Map' : locale === 'ar' ? 'عرض الخريطة' : 'Voir la carte'}
          </button>
        </div>
        <div className="mb-5 flex items-center justify-between text-sm text-muted">
          <p>{filtered.length} {locale === 'en' ? 'homes' : locale === 'ar' ? 'عقار' : 'biens'}</p>
          <p>{locale === 'en' ? 'Sort by: Newest' : locale === 'ar' ? 'الترتيب: الأحدث' : 'Tri : plus récents'}</p>
        </div>
        {filtered.length === 0 ? (
          <p className="rounded-[28px] bg-white p-8 text-sm text-muted shadow-card">{locale === 'en' ? 'No homes match these filters.' : locale === 'ar' ? 'لا عقارات تطابق هذه الفلاتر.' : 'Aucun bien pour ces filtres.'}</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((p) => <PropertyCard key={p.id} property={p} />)}
          </div>
        )}
      </section>

      {mapOpen ? (
        <div className="fixed inset-0 z-[90] bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
            <p className="text-sm font-semibold">{mapProperties.length} {locale === 'en' ? 'homes' : locale === 'ar' ? 'عقار' : 'biens'}</p>
            <div className="flex gap-2">
              {([
                ['all', locale === 'en' ? 'All markets' : locale === 'ar' ? 'كل الأسواق' : 'Tous les marchés'],
                ['ma', locale === 'ar' ? 'المغرب' : 'Maroc'],
                ['ae', locale === 'ar' ? 'دبي' : 'Dubaï']
              ] as const).map(([id, label]) => (
                <button key={id} type="button" onClick={() => setMapMarket(id)} className={`rounded-full px-3 py-1.5 text-xs font-semibold ${mapMarket === id ? 'bg-ink text-white' : 'bg-canvas'}`}>
                  {label}
                </button>
              ))}
            </div>
            <button type="button" className="btn-secondary !py-2" onClick={() => setMapOpen(false)}>{locale === 'en' ? 'Close map' : locale === 'ar' ? 'إغلاق الخريطة' : 'Fermer la carte'}</button>
          </div>
          <div className="h-[calc(100vh-57px)]">
            <CollectionMap properties={mapProperties} cluster={mapMarket === 'ae' ? 'none' : 'city'} />
          </div>
        </div>
      ) : null}
    </div>
    </div>
  );
}
