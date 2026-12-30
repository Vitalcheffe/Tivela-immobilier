'use client';

import { useMemo, useState } from 'react';
import { Link } from '@/i18n/navigation';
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

export function DevelopmentsHub({ locale, programmes }: { locale: ProgrammeLocale; programmes: OffPlanProgramme[] }) {
  const t = HUB_COPY[locale];
  const [filters, setFilters] = useState<ProgrammeFilters>(DEFAULT_PROGRAMME_FILTERS);
  const [view, setView] = useState<'grid' | 'split'>('grid');
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const [mapHub, setMapHub] = useState<'MA' | 'AE'>('MA');
  const results = useMemo(() => filterProgrammes(programmes, filters), [programmes, filters]);
  const cities = useMemo(() => Array.from(new Set(programmes.map((item) => item.city))), [programmes]);

  function patch(next: Partial<ProgrammeFilters>) {
    setFilters((prev) => ({ ...prev, ...next }));
  }

  if (programmes.length === 0) {
    return (
      <div className="rounded-[28px] border border-[#E7E3DC] bg-white px-6 py-16 text-center">
        <h2 className="font-display text-3xl font-semibold tracking-tight">
          {locale === 'en' ? 'No programme published yet' : locale === 'ar' ? 'لا مشروع منشور بعد' : 'Aucun programme publié pour l’instant'}
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-[#5C5852]">
          {locale === 'en'
            ? 'This hub stays empty until a developer publishes a real launch. Market guides remain available in the meantime.'
            : locale === 'ar'
              ? 'تبقى هذه الصفحة فارغة حتى ينشر مطوّر إطلاقاً حقيقياً. أدلة السوق متاحة في الأثناء.'
              : 'Ce hub reste vide tant qu’un promoteur n’a pas publié un lancement réel. Les guides marché restent disponibles.'}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/pour-promoteurs" className="btn-primary">
            {locale === 'en' ? 'Publish a programme' : locale === 'ar' ? 'انشر مشروعاً' : 'Publier un programme'}
          </Link>
          <Link href="/marche" className="btn-secondary">
            {locale === 'en' ? 'Market guides' : locale === 'ar' ? 'أدلة السوق' : 'Guides marché'}
          </Link>
        </div>
      </div>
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
        <div className="mt-4 grid gap-3 md:grid-cols-3">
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
