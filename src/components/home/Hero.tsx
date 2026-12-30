'use client';

import { useMemo, useState } from 'react';
import { useLocale } from 'next-intl';
import { Search } from 'lucide-react';
import { Link, useRouter } from '@/i18n/navigation';
import type { Neighborhood } from '@/lib/types';
import { parseSearchQuery, searchToParams } from '@/lib/search/parse-query';
import { useCurrency } from '@/components/providers/CurrencyProvider';
import { areaForBudget, medianInCurrency } from '@/lib/market/compare-currency';
import { formatNumber, formatPercent } from '@/lib/currency';

export type HeroZone = {
  slug: string;
  city: string;
  name: string;
  currency: string;
  medianPricePerSqm: number;
  grossYieldPct: number;
};

const COPY = {
  fr: {
    before: "Découvrez l'immobilier à fort",
    accent: 'rendement',
    after: '',
    subtitle: 'Villas, penthouses et off-plan entre Casablanca et Dubaï — photographiés, chiffrés, prêts à visiter.',
    explore: 'Explorer la collection',
    sell: 'Déposer un bien',
    search: 'Ville, quartier ou programme',
    occupancy: 'Occupation',
    yield: 'Rendement',
    pipeline: 'Pipeline',
    indicative: 'Lecture indicative',
    closed: 'Closé',
    projected: 'Projeté',
    desk: 'Desk Tivela',
    deskMeta: 'Maroc ↔ EAU',
    volume: 'Volume actif'
  },
  en: {
    before: 'Discover high-growth',
    accent: 'property investments',
    after: '',
    subtitle: 'Villas, penthouses and off-plan homes between Casablanca and Dubai — photographed, priced, ready to visit.',
    explore: 'Explore the collection',
    sell: 'List a property',
    search: 'City, neighborhood or program',
    occupancy: 'Occupancy',
    yield: 'Yield',
    pipeline: 'Pipeline',
    indicative: 'Indicative reading',
    closed: 'Closed',
    projected: 'Projected',
    desk: 'Tivela desk',
    deskMeta: 'Morocco ↔ UAE',
    volume: 'Active volume'
  },
  ar: {
    before: 'اكتشف عقارات عالية',
    accent: 'العائد',
    after: '',
    subtitle: 'فلل وبنتهاوس ومشاريع على الخارطة بين الدار البيضاء ودبي — مصوّرة ومسعّرة وجاهزة للزيارة.',
    explore: 'استكشف المجموعة',
    sell: 'انشر عقاراً',
    search: 'مدينة أو حي أو برنامج',
    occupancy: 'الإشغال',
    yield: 'العائد',
    pipeline: 'المسار',
    indicative: 'قراءة إرشادية',
    closed: 'مغلق',
    projected: 'متوقع',
    desk: 'مكتب Tivela',
    deskMeta: 'المغرب ↔ الإمارات',
    volume: 'الحجم النشط'
  }
};

export function Hero({
  neighborhoods: _neighborhoods,
  zones = [],
  listingCount = 0
}: {
  neighborhoods: Neighborhood[];
  zones?: HeroZone[];
  listingCount?: number;
}) {
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  const router = useRouter();
  const t = COPY[locale];
  const { code, rates } = useCurrency();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);

  const zoneRefs = useMemo(
    () => zones.map((zone) => ({ slug: zone.slug, city: zone.city, country: zone.currency === 'AED' ? 'AE' as const : 'MA' as const, names: [zone.name, zone.slug] })),
    [zones]
  );
  const parsed = useMemo(() => parseSearchQuery(query, zoneRefs), [query, zoneRefs]);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    const budget = parsed.budget ?? 0;
    const budgetCurrency = parsed.currency ?? code;
    const ranked = zones
      .map((zone) => {
        const price = medianInCurrency({ medianPricePerSqm: zone.medianPricePerSqm, currency: zone.currency === 'AED' ? 'AED' : 'MAD' }, code, rates);
        const area = budget > 0 ? areaForBudget(budget, budgetCurrency, { medianPricePerSqm: zone.medianPricePerSqm, currency: zone.currency === 'AED' ? 'AED' : 'MAD' }, rates) : 0;
        let rank = 0;
        if (parsed.zoneSlug && zone.slug === parsed.zoneSlug) rank += 50;
        if (parsed.city && zone.city === parsed.city) rank += 30;
        if (q && (zone.name.toLowerCase().includes(q) || zone.slug.includes(q) || zone.city.includes(q))) rank += 20;
        if (parsed.minYield && zone.grossYieldPct >= parsed.minYield) rank += 12;
        if (budget > 0 && area >= 70) rank += 10;
        else if (budget > 0 && area >= 45) rank += 4;
        if (!parsed.minYield && zone.grossYieldPct > 0) rank += zone.grossYieldPct;
        return { zone, price, area, rank };
      })
      .filter((item) => {
        if (!q) return true;
        if (parsed.zoneSlug) return item.zone.slug === parsed.zoneSlug || item.zone.city === parsed.city;
        if (parsed.city) return item.zone.city === parsed.city;
        return item.zone.name.toLowerCase().includes(q) || item.zone.slug.includes(q) || item.zone.city.includes(q);
      })
      .sort((a, b) => b.rank - a.rank || b.zone.grossYieldPct - a.zone.grossYieldPct)
      .slice(0, 6);
    return ranked;
  }, [query, zones, parsed, code, rates]);

  function go(city?: string, hood?: string) {
    if (query && !city) {
      router.push(`/collection?${searchToParams(parsed).toString()}`);
      return;
    }
    const params = new URLSearchParams();
    if (city) params.set('city', city);
    if (hood) params.set('hood', hood);
    router.push(`/collection?${params.toString()}`);
  }

  return (
    <section className="relative min-h-[100svh] overflow-hidden bg-[#4d97d4]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/media/editorial/villa-pool-modern.jpg"
        alt=""
        className="absolute inset-0 h-full w-full object-cover object-[center_42%]"
      />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(45,110,176,0.28)_0%,rgba(45,110,176,0.08)_28%,transparent_48%,transparent_72%,rgba(245,245,247,0.55)_100%)]" />
      <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-canvas via-canvas/70 to-transparent" />

      <div className="relative mx-auto flex min-h-[100svh] max-w-[1180px] flex-col items-center px-4 pb-20 pt-28 text-center md:px-8 md:pt-32">
        <h1 className={`max-w-4xl font-display text-[clamp(2.4rem,6.4vw,5.15rem)] font-semibold tracking-tight text-white drop-shadow-[0_10px_30px_rgba(12,32,64,0.35)] ${locale === 'ar' ? 'leading-[1.35]' : 'leading-[1.02]'}`}>
          {t.before}{' '}
          <em className="font-editorial text-white">{t.accent}</em>
          {t.after ? ` ${t.after}` : null}
        </h1>
        <p className="mx-auto mt-4 max-w-xl rounded-full bg-[#0b1c33]/35 px-4 py-2 text-sm font-medium leading-6 text-white shadow-[0_8px_24px_rgba(8,24,48,0.18)] backdrop-blur-md md:text-base">
          {listingCount > 0
            ? t.subtitle
            : locale === 'en'
              ? 'Market zones in Morocco and the United Arab Emirates.'
              : locale === 'ar'
                ? 'مناطق السوق في المغرب والإمارات العربية المتحدة.'
                : 'Zones de marché au Maroc et aux Émirats Arabes Unis.'}
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          {listingCount > 0 ? (
            <Link href="/collection" className="btn-primary !px-6">{t.explore}</Link>
          ) : (
            <Link href="/marche" className="btn-primary !px-6">{locale === 'en' ? 'See market zones' : locale === 'ar' ? 'عرض مناطق السوق' : 'Voir les zones'}</Link>
          )}
          {listingCount > 0 ? (
            <Link href="/sell" className="rounded-full bg-white/90 px-5 py-3 text-sm font-semibold text-ink shadow-search backdrop-blur">{t.sell}</Link>
          ) : (
            <Link href="/match" className="rounded-full bg-white/90 px-5 py-3 text-sm font-semibold text-ink shadow-search backdrop-blur">Match</Link>
          )}
        </div>

        <form
          className="relative mt-6 w-full max-w-xl"
          onSubmit={(e) => {
            e.preventDefault();
            go();
          }}
        >
          <Search size={16} className="absolute start-4 top-1/2 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            placeholder={t.search}
            className="input !rounded-full !border-white/70 !bg-white/80 !ps-11 !py-3.5 shadow-search backdrop-blur"
          />
          {open && suggestions.length > 0 ? (
            <ul className="absolute z-20 mt-2 max-h-80 w-full overflow-auto rounded-[24px] bg-white p-2 text-start shadow-lift">
              {query.trim() ? (
                <li className="flex flex-wrap gap-1.5 px-2 pb-2 pt-1">
                  {parsed.city ? <span className="rounded-full bg-canvas px-2.5 py-1 text-[11px] font-semibold">{parsed.city}</span> : null}
                  {parsed.type ? <span className="rounded-full bg-canvas px-2.5 py-1 text-[11px] font-semibold">{parsed.type}</span> : null}
                  {parsed.budget ? <span className="rounded-full bg-canvas px-2.5 py-1 text-[11px] font-semibold">{formatNumber(parsed.budget, locale)} {parsed.currency ?? code}</span> : null}
                  {parsed.minYield ? <span className="rounded-full bg-canvas px-2.5 py-1 text-[11px] font-semibold">{formatPercent(parsed.minYield, locale)}</span> : null}
                </li>
              ) : null}
              {suggestions.map((item) => (
                <li key={`${item.zone.city}-${item.zone.slug}`}>
                  <button
                    type="button"
                    className="w-full rounded-2xl px-4 py-2.5 text-start text-sm hover:bg-canvas"
                    onClick={() => {
                      setOpen(false);
                      router.push(`/marche/${item.zone.city}/${item.zone.slug}`);
                    }}
                  >
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="font-semibold">{item.zone.name}</span>
                      <span className="text-xs text-muted">{item.zone.city}</span>
                    </span>
                    <span className="mt-1 flex flex-wrap gap-x-3 text-xs text-muted">
                      <span>{formatNumber(Math.round(item.price), locale)} {code}/m²</span>
                      {item.zone.grossYieldPct > 0 ? <span>{formatPercent(item.zone.grossYieldPct, locale)}</span> : null}
                      {item.area > 0 ? <span>{formatNumber(Math.round(item.area), locale)} m²</span> : null}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </form>
        {query.trim() ? (
          <div className="mt-3 flex flex-wrap justify-center gap-2 text-xs">
            {parsed.city ? <span className="rounded-full bg-white/85 px-3 py-1 font-semibold text-ink">{parsed.city}</span> : null}
            {parsed.zoneSlug ? <span className="rounded-full bg-white/85 px-3 py-1 font-semibold text-ink">{parsed.zoneSlug}</span> : null}
            {parsed.type ? <span className="rounded-full bg-white/85 px-3 py-1 font-semibold text-ink">{parsed.type}</span> : null}
            {parsed.bedrooms ? <span className="rounded-full bg-white/85 px-3 py-1 font-semibold text-ink">{parsed.bedrooms} {locale === 'en' ? 'beds' : locale === 'ar' ? 'غرف' : 'ch.'}</span> : null}
            {parsed.budget ? <span className="rounded-full bg-white/85 px-3 py-1 font-semibold text-ink">{formatNumber(parsed.budget, locale)} {parsed.currency ?? code}</span> : null}
            {parsed.minYield ? <span className="rounded-full bg-white/85 px-3 py-1 font-semibold text-ink">{formatNumber(parsed.minYield, locale, 1)} %</span> : null}
          </div>
        ) : null}
        <div className="mt-5 flex flex-wrap justify-center gap-2 text-sm">
          <Link href="/match" className="rounded-full bg-white/85 px-3 py-1.5 font-semibold text-ink">Match</Link>
          <Link href="/simulateur?tab=cout" className="rounded-full bg-white/85 px-3 py-1.5 font-semibold text-ink">{locale === 'en' ? 'True cost' : locale === 'ar' ? 'التكلفة الكاملة' : 'Coût réel'}</Link>
          <Link href="/marche/comparer" className="rounded-full bg-white/85 px-3 py-1.5 font-semibold text-ink">{locale === 'en' ? 'Compare zones' : locale === 'ar' ? 'مقارنة المناطق' : 'Comparer les zones'}</Link>
        </div>
      </div>

      {zones.length > 0 ? (
        <>
          <aside className="glass absolute start-4 top-[38%] hidden w-[248px] rounded-[28px] p-4 text-start lg:block xl:start-10">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">{t.desk}</p>
            <p className="mt-2 text-sm font-semibold">{zones.length} {locale === 'en' ? 'zones' : locale === 'ar' ? 'منطقة' : 'zones'}</p>
            <p className="mt-1 text-[11px] text-muted">{locale === 'en' ? 'Median price / m², indicative' : locale === 'ar' ? 'وسيط السعر / م²، استرشادي' : 'Médiane / m², indicative'}</p>
            <div className="mt-3 flex h-12 items-end gap-1">
              {[...zones]
                .map((zone) => ({ zone, price: medianInCurrency({ medianPricePerSqm: zone.medianPricePerSqm, currency: zone.currency === 'AED' ? 'AED' : 'MAD' }, code, rates) }))
                .sort((a, b) => b.price - a.price)
                .slice(0, 8)
                .map(({ zone, price }) => {
                const max = Math.max(...zones.map((item) => medianInCurrency({ medianPricePerSqm: item.medianPricePerSqm, currency: item.currency === 'AED' ? 'AED' : 'MAD' }, code, rates)), 1);
                return (
                  <Link
                    key={zone.slug}
                    href={`/marche/${zone.city}/${zone.slug}`}
                    title={`${zone.name} · ${formatNumber(Math.round(price), locale)} ${code}/m² · ${formatNumber(Math.round(zone.medianPricePerSqm), locale)} ${zone.currency}/m²`}
                    className="flex-1 rounded-t bg-[#1d6fd8]"
                    style={{ height: `${Math.max(12, (price / max) * 100)}%` }}
                  />
                );
              })}
            </div>
          </aside>
          {zones.some((zone) => zone.grossYieldPct > 0) ? (
            <aside className="glass absolute end-4 top-[46%] hidden w-[220px] rounded-[28px] p-4 text-start lg:block xl:end-10">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">{t.yield}</p>
              <ul className="mt-3 space-y-2">
                {[...zones].filter((zone) => zone.grossYieldPct > 0).sort((a, b) => b.grossYieldPct - a.grossYieldPct).slice(0, 3).map((zone) => (
                  <li key={zone.slug}>
                    <Link href={`/marche/${zone.city}/${zone.slug}`} className="flex items-center justify-between text-xs">
                      <span className="truncate font-semibold">{zone.name}</span>
                      <span>{formatNumber(zone.grossYieldPct, locale, 1)} %</span>
                    </Link>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/70">
                      <div className="h-full rounded-full bg-[#0f9d6e]" style={{ width: `${Math.min(100, zone.grossYieldPct * 10)}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            </aside>
          ) : null}
        </>
      ) : null}
    </section>
  );
}
