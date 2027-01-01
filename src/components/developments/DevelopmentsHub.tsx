'use client';

import { useMemo, useState } from 'react';
import { DevelopmentCard } from '@/components/developments/DevelopmentCard';
import { ProgrammeHubMapLoader } from '@/components/developments/ProgrammeHubMapLoader';
import { HUB_COPY } from '@/components/developments/copy';
import {
  DEFAULT_PROGRAMME_FILTERS,
  filterProgrammes,
  type OffPlanProgramme,
  type ProgrammeFilters,
  type ProgrammeLocale
} from '@/lib/programmes';
import type { ZoneMedian } from '@/lib/data';
import { SellingEmptyState } from '@/components/market/SellingEmptyState';

export function DevelopmentsHub({ locale, programmes, zone }: { locale: ProgrammeLocale; programmes: OffPlanProgramme[]; zone?: ZoneMedian }) {
  const t = HUB_COPY[locale];
  const [filters, setFilters] = useState<ProgrammeFilters>(DEFAULT_PROGRAMME_FILTERS);
  const [view, setView] = useState<'grid' | 'split'>('grid');
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const [mapHub, setMapHub] = useState<'MA' | 'AE'>('MA');
  const results = useMemo(() => filterProgrammes(programmes, filters), [programmes, filters]);
  const cities = useMemo(() => Array.from(new Set(programmes.map((item) => item.city))), [programmes]);
  const zones = useMemo(() => Array.from(new Set(programmes.map((item) => item.zone).filter((value): value is string => Boolean(value)))), [programmes]);
  const developers = useMemo(
    () => Array.from(new Set(programmes.map((item) => item.developerSlug || item.developerName).filter(Boolean))),
    [programmes]
  );

  function patch(next: Partial<ProgrammeFilters>) {
    setFilters((prev) => ({ ...prev, ...next }));
  }

  if (programmes.length === 0) {
    return (
      <SellingEmptyState
        locale={locale}
        zone={zone}
        alertHref="/marche"
        title={locale === 'en' ? 'No programme published yet' : locale === 'ar' ? 'لا مشروع منشور بعد' : 'Aucun programme publié pour l’instant'}
      />
    );
  }

  return (
    <div>
      <div className="rounded-[28px] border border-[#E7E3DC] bg-white p-4 md:p-6">
        <div className="flex flex-wrap gap-2">
          {([
            ['all', t.allMarkets],
            ['MA', t.morocco],
            ['AE', locale === 'en' ? 'UAE' : locale === 'ar' ? 'الإمارات' : 'Émirats']
          ] as const).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => patch({ market: id, city: '' })}
              className={`rounded-full px-4 py-2 text-sm font-semibold ${filters.market === id ? 'bg-ink text-white' : 'border border-line bg-white'}`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-3 lg:grid-cols-4">
          <input
            value={filters.q}
            onChange={(event) => patch({ q: event.target.value })}
            placeholder={locale === 'en' ? 'Programme, developer or city' : locale === 'ar' ? 'مشروع أو مطوّر أو مدينة' : 'Programme, promoteur ou ville'}
            className="input"
          />
          <select value={filters.city} onChange={(event) => patch({ city: event.target.value })} className="input">
            <option value="">{locale === 'en' ? 'All cities' : locale === 'ar' ? 'كل المدن' : 'Toutes les villes'}</option>
            {cities.map((city) => (
              <option key={city} value={city}>{city}</option>
            ))}
          </select>
          <select value={filters.status} onChange={(event) => patch({ status: event.target.value as ProgrammeFilters['status'] })} className="input">
            <option value="all">{locale === 'en' ? 'All statuses' : locale === 'ar' ? 'كل الحالات' : 'Tous les statuts'}</option>
            <option value="launching">{locale === 'en' ? 'Launching' : locale === 'ar' ? 'إطلاق' : 'Lancement'}</option>
            <option value="selling">{locale === 'en' ? 'Selling' : locale === 'ar' ? 'قيد البيع' : 'En commercialisation'}</option>
            <option value="sold_out">{locale === 'en' ? 'Sold out' : locale === 'ar' ? 'مباع' : 'Épuisé'}</option>
            <option value="delivered">{locale === 'en' ? 'Delivered' : locale === 'ar' ? 'مسلّم' : 'Livré'}</option>
          </select>
          <select value={filters.zone} onChange={(event) => patch({ zone: event.target.value })} className="input">
            <option value="">{locale === 'en' ? 'All communities' : locale === 'ar' ? 'كل الأحياء' : 'Tous les quartiers'}</option>
            {zones.map((zone) => (
              <option key={zone} value={zone}>{zone}</option>
            ))}
          </select>
          <select value={filters.developer} onChange={(event) => patch({ developer: event.target.value })} className="input">
            <option value="">{locale === 'en' ? 'All developers' : locale === 'ar' ? 'كل المطوّرين' : 'Tous les promoteurs'}</option>
            {developers.map((developer) => (
              <option key={developer} value={developer}>{developer}</option>
            ))}
          </select>
          <input
            type="number"
            min={0}
            value={filters.maxPrice || ''}
            onChange={(event) => patch({ maxPrice: Number(event.target.value) || 0 })}
            placeholder={locale === 'en' ? 'Max budget' : locale === 'ar' ? 'الميزانية القصوى' : 'Budget max'}
            className="input"
          />
          <select value={filters.sort} onChange={(event) => patch({ sort: event.target.value as ProgrammeFilters['sort'] })} className="input">
            <option value="newest">{locale === 'en' ? 'Newest' : locale === 'ar' ? 'الأحدث' : 'Plus récents'}</option>
            <option value="price_asc">{locale === 'en' ? 'Price ascending' : locale === 'ar' ? 'السعر تصاعدياً' : 'Prix croissant'}</option>
            <option value="price_desc">{locale === 'en' ? 'Price descending' : locale === 'ar' ? 'السعر تنازلياً' : 'Prix décroissant'}</option>
            <option value="delivery">{locale === 'en' ? 'Handover' : locale === 'ar' ? 'التسليم' : 'Livraison'}</option>
            <option value="availability">{locale === 'en' ? 'Availability' : locale === 'ar' ? 'التوفر' : 'Disponibilité'}</option>
          </select>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          <span className="font-semibold tabular-nums text-ink">{results.length}</span> {t.results}
        </p>
        <div className="flex gap-2">
          <button type="button" onClick={() => setView('grid')} className={`rounded-full border px-3 py-2 text-[12px] font-semibold ${view === 'grid' ? 'border-ink bg-ink text-white' : 'border-line bg-white'}`}>
            {locale === 'en' ? 'Gallery' : locale === 'ar' ? 'معرض' : 'Galerie'}
          </button>
          <button type="button" onClick={() => setView('split')} className={`rounded-full border px-3 py-2 text-[12px] font-semibold ${view === 'split' ? 'border-ink bg-ink text-white' : 'border-line bg-white'}`}>
            {locale === 'en' ? 'List + map' : locale === 'ar' ? 'قائمة + خريطة' : 'Liste + carte'}
          </button>
        </div>
      </div>

      {results.length === 0 ? (
        <div className="mt-8 rounded-[28px] border border-line bg-white px-6 py-12 text-center">
          <p className="text-sm font-semibold">{t.empty}</p>
          <button type="button" onClick={() => setFilters(DEFAULT_PROGRAMME_FILTERS)} className="mt-4 text-sm font-semibold underline">
            {t.reset}
          </button>
        </div>
      ) : view === 'grid' ? (
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {results.map((programme) => (
            <DevelopmentCard key={programme.slug} locale={locale} programme={programme} active={activeSlug === programme.slug} onHover={setActiveSlug} />
          ))}
        </div>
      ) : (
        <div className="mt-8 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(320px,0.9fr)]">
          <div className="space-y-4">
            {results.map((programme) => (
              <div key={programme.slug} id={`programme-${programme.slug}`}>
                <DevelopmentCard locale={locale} programme={programme} active={activeSlug === programme.slug} onHover={setActiveSlug} />
              </div>
            ))}
          </div>
          <div className="h-[min(68vh,560px)] lg:sticky lg:top-28">
            <div className="mb-2 flex gap-2">
              <button type="button" onClick={() => setMapHub('MA')} className={`rounded-full border px-3 py-1.5 text-[12px] font-semibold ${mapHub === 'MA' ? 'border-ink bg-ink text-white' : 'border-line bg-white'}`}>
                {locale === 'en' ? 'Morocco' : locale === 'ar' ? 'المغرب' : 'Maroc'}
              </button>
              <button type="button" onClick={() => setMapHub('AE')} className={`rounded-full border px-3 py-1.5 text-[12px] font-semibold ${mapHub === 'AE' ? 'border-ink bg-ink text-white' : 'border-line bg-white'}`}>
                {locale === 'en' ? 'UAE' : locale === 'ar' ? 'الإمارات' : 'Émirats'}
              </button>
            </div>
            <ProgrammeHubMapLoader
              programmes={results}
              activeSlug={activeSlug}
              hub={mapHub}
              onSelect={(slug) => {
                setActiveSlug(slug);
                document.getElementById(`programme-${slug}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
