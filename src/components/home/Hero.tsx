'use client';

import { useMemo, useState } from 'react';
import { useLocale } from 'next-intl';
import { motion, useReducedMotion } from 'framer-motion';
import { Search } from 'lucide-react';
import { Link, useRouter } from '@/i18n/navigation';
import { CITIES } from '@/lib/constants';
import type { Neighborhood } from '@/lib/types';
import type { ZoneMedian } from '@/lib/data';
import { useMarket } from '@/components/providers/MarketProvider';
import { zoneNameOf, zonePathOf } from '@/lib/data';
import { formatNumber } from '@/lib/currency';
import { parseNaturalQuery } from '@/components/search/parse-query';
import { writePrefs } from '@/components/layout/prefs';

const COPY = {
  fr: {
    line: "Investissez dans l'immobilier",
    accent: "d'exception",
    explore: 'Commencer',
    search: 'villa à Marrakech 5M',
    yield: 'Rendement moyen',
    zones: 'zones',
    footnote: 'Médianes de marché indicatives, non contractuelles. Photo d’illustration, pas une annonce.'
  },
  en: {
    line: 'Invest in exceptional',
    accent: 'real estate',
    explore: 'Start investing',
    search: 'villa in Marrakech 5M',
    yield: 'Average yield',
    zones: 'zones',
    footnote: 'Indicative market medians, not contractual. Illustrative photo, not a listing.'
  },
  ar: {
    line: 'استثمر في عقار',
    accent: 'استثنائي',
    explore: 'ابدأ',
    search: 'فيلا في مراكش 5 ملايين',
    yield: 'متوسط العائد',
    zones: 'مناطق',
    footnote: 'متوسطات سوق إرشادية وغير تعاقدية. صورة توضيحية وليست إعلاناً.'
  }
};

function averageYield(zones: ZoneMedian[]): number | null {
  if (zones.length === 0) return null;
  return zones.reduce((sum, zone) => sum + zone.grossYieldPct, 0) / zones.length;
}

export function Hero({
  neighborhoods,
  zones
}: {
  neighborhoods: Pick<Neighborhood, 'slug' | 'city' | 'name_fr' | 'name_en' | 'name_ar'>[];
  zones: ZoneMedian[];
}) {
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  const router = useRouter();
  const { market } = useMarket();
  const reduced = useReducedMotion();
  const t = COPY[locale];
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);

  const marketZones = useMemo(
    () => (market === 'compare' ? zones : zones.filter((z) => z.country === market)),
    [zones, market]
  );
  const yieldAvg = averageYield(marketZones);
  const topZones = useMemo(
    () => [...marketZones].sort((a, b) => b.medianPricePerSqm - a.medianPricePerSqm).slice(0, 5),
    [marketZones]
  );
  const maxMedian = topZones[0]?.medianPricePerSqm ?? 1;
  const gauge = yieldAvg ? Math.min(100, Math.round((yieldAvg / 8) * 100)) : 0;

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    const cities = CITIES.filter((c) => market === 'compare' || c.country === market).map((c) => ({
      slug: c.slug,
      label: c[locale],
      href: `/marche/${c.slug}`
    }));
    const zoneHits = marketZones.map((z) => ({
      slug: z.slug,
      label: `${zoneNameOf(z, locale)} · ${z.cityLabel[locale]}`,
      href: zonePathOf(z)
    }));
    const hoods = neighborhoods.map((n) => ({
      slug: n.slug,
      label: locale === 'ar' ? n.name_ar : locale === 'en' ? n.name_en : n.name_fr,
      href: `/collection?city=${n.city}&hood=${n.slug}`
    }));
    const all = [...cities, ...zoneHits, ...hoods];
    if (!q) return all.slice(0, 7);
    return all.filter((s) => s.label.toLowerCase().includes(q) || s.slug.includes(q)).slice(0, 7);
  }, [query, neighborhoods, locale, market, marketZones]);

  function go(href?: string) {
    if (href) {
      router.push(href);
      return;
    }
    const parsed = parseNaturalQuery(query);
    writePrefs({
      budget: parsed.budget ?? null,
      currency: parsed.currency ?? undefined,
      intent: parsed.intent ?? null,
      hub: parsed.hub ?? (market === 'compare' ? 'compare' : market)
    });
    router.push(parsed.collectionHref);
  }

  const marketLabel =
    market === 'AE'
      ? locale === 'ar' ? 'الإمارات' : locale === 'en' ? 'UAE' : 'Émirats'
      : market === 'compare'
        ? locale === 'ar' ? 'الممر' : locale === 'en' ? 'Corridor' : 'Corridor'
        : locale === 'ar' ? 'المغرب' : locale === 'en' ? 'Morocco' : 'Maroc';

  return (
    <section className="relative min-h-[100svh] overflow-hidden bg-[#7eb6ea]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/media/editorial/villa-pool-modern.jpg"
        alt=""
        className="absolute inset-0 h-full w-full object-cover object-[center_62%]"
      />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(126,182,234,0.18)_0%,rgba(126,182,234,0.04)_28%,transparent_48%,transparent_68%,rgba(238,241,245,0.55)_86%,#EEF1F5_100%)]" />

      <div className="relative mx-auto flex min-h-[100svh] max-w-[1180px] flex-col items-center px-4 pb-28 pt-28 text-center md:px-8 md:pt-32">
        <h1 className={`max-w-3xl font-display text-[clamp(2.5rem,6vw,4.6rem)] font-medium tracking-tight text-white drop-shadow-[0_8px_24px_rgba(20,60,110,0.28)] ${locale === 'ar' ? 'leading-[1.35]' : 'leading-[1.05]'}`}>
          <span className="block">{t.line}</span>
          <em className="font-editorial font-normal text-white">{t.accent}</em>
        </h1>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/match" className="btn-primary !px-6">{locale === 'en' ? 'Tivela Match' : 'Tivela Match'}</Link>
          <Link href="/marche" className="rounded-full bg-white/90 px-5 py-3 text-sm font-semibold text-ink shadow-search">{t.explore}</Link>
        </div>

        <form
          className="relative mt-6 w-full max-w-xl"
          onSubmit={(e) => {
            e.preventDefault();
            go();
          }}
        >
          <Search size={16} className="absolute start-4 top-1/2 -translate-y-1/2 text-ink/50" />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            placeholder={t.search}
            className="w-full rounded-full border border-white bg-white px-4 py-3.5 ps-11 text-sm text-ink shadow-search placeholder:text-[#5F6672]"
          />
          {open && suggestions.length > 0 ? (
            <ul className="absolute z-20 mt-2 max-h-72 w-full overflow-auto rounded-[24px] bg-white p-2 text-start shadow-lift">
              {suggestions.map((s) => (
                <li key={`${s.slug}-${s.href}`}>
                  <button
                    type="button"
                    className="w-full rounded-2xl px-4 py-2.5 text-start text-sm hover:bg-canvas"
                    onClick={() => {
                      setQuery(s.label);
                      setOpen(false);
                      go(s.href);
                    }}
                  >
                    {s.label}
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </form>
        <p className="mt-5 max-w-lg text-[11px] leading-5 text-white/90 drop-shadow">{t.footnote}</p>
      </div>

      <motion.aside
        className="glass absolute start-4 top-[38%] hidden w-[220px] rounded-[28px] p-4 text-start lg:block xl:start-8"
        animate={reduced ? undefined : { y: [0, -8, 0] }}
        transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
      >
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">{t.yield}</p>
        <div className="mt-3 flex items-center gap-3">
          <svg viewBox="0 0 72 72" className="h-[72px] w-[72px] shrink-0" aria-hidden="true">
            <circle cx="36" cy="36" r="26" fill="none" stroke="#E7ECFF" strokeWidth="8" />
            <circle
              cx="36"
              cy="36"
              r="26"
              fill="none"
              stroke="#2F55FF"
              strokeWidth="8"
              strokeDasharray={`${(gauge / 100) * 163} 163`}
              strokeLinecap="round"
              transform="rotate(-90 36 36)"
            />
            <text x="36" y="40" textAnchor="middle" fontSize="13" fontWeight="700" fill="#111114">
              {yieldAvg ? `${yieldAvg.toFixed(1)}%` : '—'}
            </text>
          </svg>
          <div>
            <p className="text-2xl font-semibold tabular-nums">{marketZones.length}</p>
            <p className="text-xs text-muted">{t.zones} · {marketLabel}</p>
          </div>
        </div>
      </motion.aside>

      <motion.aside
        className="glass absolute end-4 top-[36%] hidden w-[236px] rounded-[28px] p-4 text-start lg:block xl:end-8"
        animate={reduced ? undefined : { y: [0, 10, 0] }}
        transition={{ duration: 7.2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
          {locale === 'ar' ? 'أعلى المتوسطات' : locale === 'en' ? 'Highest medians' : 'Médianes les plus hautes'}
        </p>
        <div className="mt-3 flex h-16 items-end gap-1.5">
          {topZones.map((zone, index) => (
            <span
              key={zone.slug}
              title={zoneNameOf(zone, locale)}
              className={`flex-1 rounded-full ${index === 0 ? 'bg-cobalt' : 'bg-cobalt/35'}`}
              style={{ height: `${Math.max(28, (zone.medianPricePerSqm / maxMedian) * 100)}%` }}
            />
          ))}
        </div>
        {topZones[0] ? (
          <Link href={zonePathOf(topZones[0])} className="mt-3 block">
            <p className="text-sm font-semibold">{zoneNameOf(topZones[0], locale)}</p>
            <p className="text-lg font-semibold tabular-nums" dir="ltr">
              {formatNumber(topZones[0].medianPricePerSqm, locale)}{' '}
              <span className="text-xs font-medium text-muted">{topZones[0].currency}/m²</span>
            </p>
          </Link>
        ) : null}
      </motion.aside>
    </section>
  );
}
