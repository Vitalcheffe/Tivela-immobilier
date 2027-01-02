'use client';

import Image from 'next/image';

import { useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { useLocale } from 'next-intl';
import { Link, usePathname, useRouter } from '@/i18n/navigation';
import { useCurrency } from '@/components/providers/CurrencyProvider';
import type { Property } from '@/lib/types';
import { AlertDrawer } from './AlertDrawer';
import { CollectionFilters } from './CollectionFilters';
import { CollectionSearch } from './CollectionSearch';
import { PropertyCard } from './PropertyCard';
import { QuickView } from './QuickView';
import { CompareTray } from './CompareTray';
import {
  DEFAULT_FILTERS,
  STORAGE_KEY,
  filterProperties,
  bindCatalogZones,
  filtersFromSearchParams,
  filtersToSearchParams,
  sortProperties,
  summarizeFilters,
  type CollectionFilters as Filters,
  type SavedSearch,
  type SearchHit,
  type SortKey,
  type ViewMode
} from './catalog';
import { COLLECTION_COPY, type CollectionLocale } from './copy';
import { SellingEmptyState } from '@/components/market/SellingEmptyState';
import { parseSearchQuery } from '@/lib/search/parse-query';
import { medianInCurrency } from '@/lib/market/compare-currency';
import { formatNumber } from '@/lib/currency';

const CollectionHubMaps = dynamic(() => import('./CollectionMap').then((mod) => mod.CollectionHubMaps), {
  ssr: false,
  loading: () => <div className="grid h-full min-h-[320px] place-items-center rounded-[20px] border border-[#E7E3DC] bg-white text-sm text-[#5C5852]">…</div>
});

function scrollToListing(slug: string) {
  document.getElementById(`collection-listing-${slug}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function readSaved(): SavedSearch[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SavedSearch[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function CollectionView({
  properties,
  zones = [],
  emptyZone,
  initialQuery = ''
}: {
  properties: Property[];
  neighborhoods?: unknown;
  zones?: import('./catalog').ZoneRef[];
  emptyZone?: import('@/lib/data').ZoneMedian;
  initialQuery?: string;
}) {
  bindCatalogZones(zones);
  const locale = useLocale() as CollectionLocale;
  const copy = COLLECTION_COPY[locale];
  const searchParams = new URLSearchParams(initialQuery);
  const router = useRouter();
  const pathname = usePathname();
  const { code, setCode, rates } = useCurrency();
  const displayCurrency = code === 'USD' ? 'EUR' : code;
  const [filters, setFilters] = useState<Filters>(() => ({ ...DEFAULT_FILTERS, ...filtersFromSearchParams(searchParams) }));
  const [hoverSlug, setHoverSlug] = useState<string | null>(null);
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [mobileMap, setMobileMap] = useState(false);
  const catalogueEmpty = properties.length === 0;
  const [saved, setSaved] = useState<SavedSearch[]>([]);
  const [toast, setToast] = useState('');
  const [quickView, setQuickView] = useState<Property | null>(null);
  const [compareSlugs, setCompareSlugs] = useState<string[]>([]);

  useEffect(() => {
    setSaved(readSaved());
  }, []);

  useEffect(() => {
    if (code === 'USD') setCode('EUR');
  }, [code, setCode]);

  useEffect(() => {
    const params = filtersToSearchParams(filters);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }, [filters, pathname, router]);

  const visible = useMemo(() => {
    const filtered = filterProperties(properties, filters, displayCurrency, rates);
    return sortProperties(filtered, filters.sort, locale, displayCurrency, rates);
  }, [properties, filters, displayCurrency, rates, locale]);

  function patch(next: Partial<Filters>) {
    setFilters((prev) => ({ ...prev, ...next }));
  }

  function persist(nextSaved: SavedSearch[]) {
    setSaved(nextSaved);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSaved));
  }

  function saveCurrent() {
    const entry: SavedSearch = {
      id: `${Date.now()}`,
      createdAt: new Date().toISOString(),
      label: summarizeFilters(filters, locale),
      filters
    };
    persist([entry, ...saved.filter((item) => item.label !== entry.label)].slice(0, 12));
    setToast(copy.saved);
  }

  function pick(hit: SearchHit) {
    if (hit.kind === 'listing' && hit.slug) {
      patch({ q: hit.label, city: hit.city ?? '', hood: hit.hood ?? '' });
      setActiveSlug(hit.slug);
      return;
    }
    if (hit.kind === 'hood') {
      patch({ q: hit.label, city: hit.city ?? '', hood: hit.hood ?? '' });
      return;
    }
    patch({ q: hit.label, city: hit.city ?? '', hood: '' });
  }

  const sortOptions: { id: SortKey; label: string }[] = [
    { id: 'gap', label: copy.sortGap },
    { id: 'yield', label: copy.sortYield },
    { id: 'price_asc', label: copy.sortPriceAsc },
    { id: 'price_desc', label: copy.sortPriceDesc },
    { id: 'surface', label: copy.sortSurface }
  ];

  return (
    <div className="bg-[#FAF9F6] pb-32 text-[#111111] md:pb-24">
      <div className="mx-auto max-w-[1240px] px-4 pb-10 pt-3 md:px-8 md:pb-14">
        <p className="mt-3 max-w-2xl text-sm text-[#5C5852] md:text-base">{catalogueEmpty ? copy.subtitle : copy.subtitleLive}</p>

        {!catalogueEmpty && filters.q && zones.length > 0 ? (
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {zones
              .filter((zone) => {
                const parsed = parseSearchQuery(filters.q, zones.map((item) => ({ slug: item.slug, city: item.city, country: item.country, names: [item.name.fr, item.name.en, item.name.ar, item.slug] })));
                if (parsed.zoneSlug && zone.slug !== parsed.zoneSlug) return false;
                if (parsed.city && zone.city !== parsed.city) return false;
                if (parsed.minYield && zone.grossYieldPct < parsed.minYield) return false;
                if (!parsed.zoneSlug && !parsed.city && !zone.name[locale].toLowerCase().includes(filters.q.toLowerCase()) && !zone.slug.includes(filters.q.toLowerCase())) return false;
                return true;
              })
              .slice(0, 6)
              .map((zone) => (
                <Link key={`q-${zone.city}-${zone.slug}`} href={`/marche/${zone.city}/${zone.slug}`} className="rounded-[20px] border border-[#E7E3DC] bg-white p-4">
                  <p className="text-xs text-[#5C5852]">{zone.cityLabel[locale]}</p>
                  <p className="mt-1 font-semibold">{zone.name[locale]}</p>
                  <p className="mt-2 text-sm tabular-nums">{formatNumber(Math.round(medianInCurrency({ medianPricePerSqm: zone.medianPricePerSqm, currency: zone.currency }, displayCurrency, rates)), locale)} {displayCurrency}/m²</p>
                </Link>
              ))}
          </div>
        ) : null}

        {catalogueEmpty ? (
          <div className="mt-8">
            <div className="mb-4 overflow-hidden rounded-[28px] border border-[#E7E3DC] bg-white">
              <div className="grid grid-cols-3 gap-1 p-1">
                {['/media/editorial/morocco-riad.webp', '/media/editorial/villa-pool-modern.jpg', '/media/editorial/dubai-marina.jpg'].map((src, index) => (
                  <div key={src} className={`relative overflow-hidden rounded-[22px] bg-[#E9EEF2] ${index === 1 ? 'aspect-[3/4]' : 'aspect-[3/4]'}`}>
                    <Image src={src} alt="" fill sizes="33vw" className="object-cover" />
                  </div>
                ))}
              </div>
              <p className="px-5 pb-4 pt-1 text-xs leading-5 text-[#5C5852]">
                {locale === 'en' ? 'The places, the lifestyle, the prices: the first listings will appear here, with their own photographs.' : locale === 'ar' ? 'الأماكن، طريقة العيش، الأسعار: ستظهر هنا أول الإعلانات مع صورها الخاصة.' : 'Les lieux, l’art de vivre, les prix : les premières annonces paraîtront ici, avec leurs propres photographies.'}
              </p>
            </div>
            <SellingEmptyState
              locale={locale}
              zone={emptyZone}
              title={locale === 'en' ? 'No home published yet' : locale === 'ar' ? 'لا عقار منشور بعد' : 'Aucun bien publié pour l’instant'}
            />
          <div className="mt-4 rounded-[28px] border border-[#E7E3DC] bg-white p-6">
            <div className="flex flex-wrap gap-3">
              <Link href="/sell" className="inline-flex min-h-11 items-center rounded-full bg-[#111111] px-4 text-sm font-semibold text-white">
                {locale === 'en' ? 'List a property' : locale === 'ar' ? 'انشر عقاراً' : 'Publier un bien'}
              </Link>
              <button type="button" onClick={() => setDrawerOpen(true)} className="inline-flex min-h-11 items-center rounded-full border border-[#E7E3DC] px-4 text-sm font-semibold">
                {copy.emptyCta}
              </button>
              <Link href="/programmes" className="inline-flex min-h-11 items-center rounded-full border border-[#E7E3DC] px-4 py-2.5 text-sm font-semibold">
                {locale === 'en' ? 'Off-plan programmes' : locale === 'ar' ? 'المشاريع على الخارطة' : 'Programmes off-plan'}
              </Link>
              <Link href="/marche" className="inline-flex min-h-11 items-center rounded-full border border-[#E7E3DC] px-4 py-2.5 text-sm font-semibold">
                {locale === 'en' ? 'Market guides' : locale === 'ar' ? 'أدلة السوق' : 'Guides marché'}
              </Link>
            </div>
            {zones.length > 0 ? (
              <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {zones
                  .filter((zone) => {
                    const parsed = parseSearchQuery(filters.q, zones.map((item) => ({ slug: item.slug, city: item.city, country: item.country, names: [item.name.fr, item.name.en, item.name.ar, item.slug] })));
                    if (parsed.zoneSlug && zone.slug !== parsed.zoneSlug) return false;
                    if (parsed.city && zone.city !== parsed.city) return false;
                    if (parsed.minYield && zone.grossYieldPct < parsed.minYield) return false;
                    if (parsed.budget) {
                      const budgetCurrency = parsed.currency ?? displayCurrency;
                      const median = medianInCurrency({ medianPricePerSqm: zone.medianPricePerSqm, currency: zone.currency }, budgetCurrency, rates);
                      if (median * 80 > parsed.budget) return false;
                    }
                    return true;
                  })
                  .slice(0, 6)
                  .map((zone) => (
                  <Link key={`${zone.city}-${zone.slug}`} href={`/marche/${zone.city}/${zone.slug}`} className="rounded-[20px] border border-[#E7E3DC] p-4">
                    <p className="text-xs text-[#5C5852]">{zone.cityLabel[locale]}</p>
                    <p className="mt-1 font-semibold">{zone.name[locale]}</p>
                    <p className="mt-2 text-sm tabular-nums">{formatNumber(Math.round(medianInCurrency({ medianPricePerSqm: zone.medianPricePerSqm, currency: zone.currency }, displayCurrency, rates)), locale)} {displayCurrency}/m²</p>
                    <p className="text-xs text-[#5C5852]">{formatNumber(Math.round(zone.medianPricePerSqm), locale)} {zone.currency}/m²</p>
                  </Link>
                ))}
              </div>
            ) : null}
          </div>
          </div>
        ) : (
        <div className="mt-8 rounded-[28px] border border-[#E7E3DC] bg-white p-4 md:p-6">
          <CollectionSearch
            locale={locale}
            copy={copy}
            filters={filters}
            properties={properties}
            onIntent={(intent) =>
              patch({
                intent,
                sort: intent === 'yield' ? 'yield' : filters.intent === 'yield' ? 'gap' : filters.sort
              })
            }
            onQuery={(q) => {
              const parsed = parseSearchQuery(
                q,
                zones.map((zone) => ({
                  slug: zone.slug,
                  city: zone.city,
                  country: zone.country,
                  names: [zone.name.fr, zone.name.en, zone.name.ar, zone.slug]
                }))
              );
              patch({
                q,
                city: parsed.city ?? '',
                hood: parsed.zoneSlug ?? '',
                hub: parsed.hub === 'AE' ? 'ae' : parsed.hub === 'MA' ? 'ma' : filters.hub,
                types: parsed.type ? [parsed.type] : filters.types,
                beds: parsed.bedrooms ?? filters.beds,
                maxPrice: parsed.budget ?? filters.maxPrice,
                minYield: parsed.minYield ?? filters.minYield
              });
            }}
            onPick={pick}
          />
          <button type="button" className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold md:hidden" onClick={() => setFiltersOpen(true)}>
            {locale === 'en' ? 'Filters' : locale === 'ar' ? 'تصفية' : 'Filtres'}
          </button>
          <div className="mt-5 hidden border-t border-[#E7E3DC] pt-5 md:block">
            <CollectionFilters
              copy={copy}
              filters={filters}
              currency={displayCurrency}
              onChange={patch}
              onCurrency={(next) => setCode(next)}
              onReset={() => setFilters({ ...DEFAULT_FILTERS })}
            />
          </div>
        </div>
        )}

        {catalogueEmpty ? null : (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-[#5C5852]">
            {visible.length} {visible.length === 1 ? copy.resultOne : copy.results}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-2 text-sm">
              <span className="text-[#5C5852]">{copy.sort}</span>
              <select
                value={filters.sort}
                onChange={(event) => patch({ sort: event.target.value as SortKey })}
                className="rounded-full border border-[#E7E3DC] bg-white px-3 py-2 text-sm outline-none"
              >
                {sortOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
            {(['grid', 'split'] as ViewMode[]).map((view) => (
              <button
                key={view}
                type="button"
                onClick={() => patch({ view })}
                className={`hidden min-h-11 rounded-full border px-3 py-2 text-[12px] font-semibold md:inline-flex ${
                  filters.view === view ? 'border-[#111111] bg-[#111111] text-white' : 'border-[#E7E3DC] bg-white'
                }`}
              >
                {view === 'grid' ? copy.viewGrid : copy.viewSplit}
              </button>
            ))}
            <button type="button" onClick={saveCurrent} className="rounded-full border border-[#E7E3DC] bg-white px-3 py-2 text-[12px] font-semibold">
              {copy.saveSearch}
            </button>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="rounded-full bg-[#111111] px-3 py-2 text-[12px] font-semibold text-white"
            >
              {copy.alertCta}
            </button>
          </div>
        </div>
        )}

        {toast ? <p className="mt-3 text-sm text-[#5C5852]">{toast}</p> : null}

        {visible.length === 0 && !catalogueEmpty ? (
          <div className="mt-8 rounded-[24px] border border-[#E7E3DC] bg-white p-8">
            <p className="text-sm text-[#5C5852]">{copy.empty}</p>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="mt-4 rounded-full bg-[#111111] px-4 py-2.5 text-sm font-semibold text-white"
            >
              {copy.emptyCta}
            </button>
          </div>
        ) : (
          <>
          {mobileMap ? (
          <div id="collection-mobile-map" className="mt-8 h-[min(72vh,620px)] md:hidden">
            <CollectionHubMaps
              properties={visible}
              hub={filters.hub}
              copy={copy}
              locale={locale}
              activeSlug={activeSlug}
              hoverSlug={hoverSlug}
              onSelect={(slug) => {
                setActiveSlug(slug);
                setMobileMap(false);
                scrollToListing(slug);
              }}
              onHover={setHoverSlug}
            />
          </div>
          ) : null}
          <div className={mobileMap ? 'hidden md:block' : ''}>
          {filters.view === 'grid' ? (
          <div className={`mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3 ${mobileMap ? 'hidden md:grid' : ''}`}>
            {visible.map((property) => (
              <PropertyCard
                key={property.id}
                property={property}
                active={activeSlug === property.slug || hoverSlug === property.slug}
                onHover={setHoverSlug}
                onQuickView={setQuickView}
                compared={compareSlugs.includes(property.slug)}
                onCompare={(item) =>
                  setCompareSlugs((prev) =>
                    prev.includes(item.slug) ? prev.filter((slug) => slug !== item.slug) : prev.length >= 3 ? prev : [...prev, item.slug]
                  )
                }
              />
            ))}
          </div>
        ) : (
          <div className="mt-8 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(320px,0.9fr)]">
            <div className="order-2 space-y-4 lg:order-1">
              <p className="text-xs text-[#5C5852]">{copy.mapHint}</p>
              {visible.map((property) => (
                <div
                  key={property.id}
                  id={`collection-listing-${property.slug}`}
                  onClick={() => setActiveSlug(property.slug)}
                >
                  <PropertyCard
                    property={property}
                    layout="list"
                    active={activeSlug === property.slug || hoverSlug === property.slug}
                    onHover={setHoverSlug}
                    onQuickView={setQuickView}
                    compared={compareSlugs.includes(property.slug)}
                    onCompare={(item) =>
                      setCompareSlugs((prev) =>
                        prev.includes(item.slug) ? prev.filter((slug) => slug !== item.slug) : prev.length >= 3 ? prev : [...prev, item.slug]
                      )
                    }
                  />
                </div>
              ))}
            </div>
            <div className="order-1 h-[min(68vh,520px)] min-h-[360px] lg:order-2 lg:sticky lg:top-24 lg:h-[calc(100vh-8rem)]">
              <CollectionHubMaps
                properties={visible}
                hub={filters.hub}
                copy={copy}
                locale={locale}
                activeSlug={activeSlug}
                hoverSlug={hoverSlug}
                onSelect={(slug) => {
                  setActiveSlug(slug);
                  scrollToListing(slug);
                }}
                onHover={setHoverSlug}
              />
            </div>
          </div>
          )}
          </div>
          </>
        )}
      </div>

      <AlertDrawer
        open={drawerOpen}
        locale={locale}
        copy={copy}
        filters={filters}
        saved={saved}
        onClose={() => setDrawerOpen(false)}
        onApply={(next) => {
          setFilters(next);
          setDrawerOpen(false);
        }}
        onRemove={(id) => persist(saved.filter((item) => item.id !== id))}
        onSaveLocal={saveCurrent}
        onAlertSaved={setToast}
      />
      <QuickView property={quickView} locale={locale} onClose={() => setQuickView(null)} />
      <CompareTray
        properties={properties.filter((item) => compareSlugs.includes(item.slug))}
        locale={locale}
        onRemove={(slug) => setCompareSlugs((prev) => prev.filter((item) => item !== slug))}
        onClear={() => setCompareSlugs([])}
      />

      {filtersOpen ? (
        <div className="fixed inset-0 z-[70] md:hidden">
          <button type="button" className="absolute inset-0 bg-black/35" aria-label={locale === 'en' ? 'Close filters' : locale === 'ar' ? 'إغلاق عوامل التصفية' : 'Fermer'} onClick={() => setFiltersOpen(false)} />
          <div
            className="absolute inset-x-0 bottom-0 max-h-[82vh] overflow-y-auto rounded-t-[28px] border border-[#E7E3DC] bg-white p-5"
            style={{ paddingBottom: 'calc(1.25rem + env(safe-area-inset-bottom))' }}
            role="dialog"
            aria-modal="true"
          >
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm font-semibold">{locale === 'en' ? 'Filters' : locale === 'ar' ? 'تصفية' : 'Filtres'}</p>
              <button type="button" className="min-h-11 px-3 text-sm font-semibold" onClick={() => setFiltersOpen(false)}>
                {locale === 'en' ? 'Done' : locale === 'ar' ? 'تم' : 'OK'}
              </button>
            </div>
            <CollectionFilters
              copy={copy}
              filters={filters}
              currency={displayCurrency}
              onChange={patch}
              onCurrency={(next) => setCode(next)}
              onReset={() => setFilters({ ...DEFAULT_FILTERS })}
            />
          </div>
        </div>
      ) : null}

      {!catalogueEmpty ? (
        <button
          type="button"
          className="fixed end-4 z-[58] min-h-11 rounded-full bg-[#111111] px-5 text-sm font-semibold text-white shadow-lift md:hidden"
          style={{ bottom: 'calc(5.5rem + env(safe-area-inset-bottom))' }}
          onClick={() => {
            setMobileMap((value) => {
              const next = !value;
              if (next) window.setTimeout(() => document.getElementById('collection-mobile-map')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
              return next;
            });
          }}
        >
          {mobileMap
            ? locale === 'en'
              ? 'List'
              : locale === 'ar'
                ? 'القائمة'
                : 'Liste'
            : locale === 'en'
              ? 'Map'
              : locale === 'ar'
                ? 'الخريطة'
                : 'Carte'}
        </button>
      ) : null}
    </div>
  );
}
