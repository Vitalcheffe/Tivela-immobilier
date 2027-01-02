'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import type { ZoneMedian } from '@/lib/data';
import { convert } from '@/lib/currency';
import { areaForBudget, medianInCurrency } from '@/lib/market/compare-currency';
import { useCurrency } from '@/components/providers/CurrencyProvider';
import { AnimatedFigure } from '@/components/arguments/AnimatedFigure';
import { SourcePill } from '@/components/arguments/SourcePill';
import { HeroSearch } from '@/components/home/HeroSearch';
import { readVisitorIntent, writeVisitorIntent } from '@/lib/visitor-intent';
import { isGenericZoneSource } from '@/lib/market/provenance';
import { prefersReducedMotion } from '@/components/map/atlas-geo';
import { FLIGHT_STOPS, scrollProgress, stopAt, type FlightStopId } from './flight-path';
import type { HeroZone } from './Hero';

const FlightMap = dynamic(() => import('./FlightMap').then((mod) => mod.FlightMap), { ssr: false });

const POSTER = '/media/editorial/hero-flight-poster.webp';

const COPY = {
  fr: {
    before: 'Votre budget,',
    accent: 'lu des deux côtés.',
    primary: 'Voir ce que j’achète',
    secondary: 'Calculer le coût réel',
    search: 'Ville, quartier ou zone',
    budget: 'Budget',
    coast: 'Côte atlantique',
    casablanca: 'Casablanca',
    dubai: 'Dubaï résidentiel',
    emirates: 'Sept émirats',
    sample: 'n'
  },
  en: {
    before: 'Your budget,',
    accent: 'read on both shores.',
    primary: 'See what I can buy',
    secondary: 'Calculate the true cost',
    search: 'City, neighbourhood or zone',
    budget: 'Budget',
    coast: 'Atlantic coast',
    casablanca: 'Casablanca',
    dubai: 'Residential Dubai',
    emirates: 'Seven emirates',
    sample: 'sample'
  },
  ar: {
    before: 'ميزانيتك،',
    accent: 'مقروءة على الضفتين.',
    primary: 'اعرف ماذا أشتري',
    secondary: 'احسب الكلفة الحقيقية',
    search: 'مدينة أو حي أو منطقة',
    budget: 'الميزانية',
    coast: 'الساحل الأطلسي',
    casablanca: 'الدار البيضاء',
    dubai: 'دبي السكنية',
    emirates: 'الإمارات السبع',
    sample: 'عينة'
  }
} as const;

function sourceName(zone: ZoneMedian, locale: 'fr' | 'en' | 'ar') {
  return zone.country === 'AE' ? (locale === 'ar' ? 'تجميع دبي' : locale === 'en' ? 'Dubai aggregate' : 'Agrégat Dubaï') : locale === 'ar' ? 'تجميع الحي' : locale === 'en' ? 'Neighbourhood aggregate' : 'Agrégat de quartier';
}

function sourceLabel(zone: ZoneMedian, locale: 'fr' | 'en' | 'ar') {
  const day = zone.observationEnd?.slice(0, 10) || zone.updatedAt?.slice(0, 10) || '';
  const label = sourceName(zone, locale);
  return day ? `${label} · ${day}` : label;
}

/** Raw provenance strings are stored in French; generic ones read as the localized aggregate name outside French. */
function provenanceLabel(zone: ZoneMedian, locale: 'fr' | 'en' | 'ar') {
  if (zone.source && (locale === 'fr' || !isGenericZoneSource(zone.source))) return zone.source;
  return locale === 'fr' ? sourceLabel(zone, locale) : sourceName(zone, locale);
}

export function FlightHero({
  locale,
  zones,
  searchZones
}: {
  locale: 'fr' | 'en' | 'ar';
  zones: ZoneMedian[];
  searchZones: HeroZone[];
}) {
  const t = COPY[locale];
  const { code, rates } = useCurrency();
  const sectionRef = useRef<HTMLElement>(null);
  const [budget, setBudget] = useState(3_000_000);
  const [stop, setStop] = useState<FlightStopId | null>('coast');
  const [reduce, setReduce] = useState(false);
  const [loadMap, setLoadMap] = useState(false);
  const [mapReady, setMapReady] = useState(false);
  const [heroVisible, setHeroVisible] = useState(true);
  const target = useRef(0);
  const shown = useRef(0);

  useEffect(() => {
    const saved = readVisitorIntent();
    if (saved) setBudget(Math.round(convert(saved.budget, saved.currency, code, rates)));
  }, [code, rates]);

  useEffect(() => {
    const reduced = prefersReducedMotion();
    setReduce(reduced);
    if (reduced) return;
    let cancelled = false;
    const arm = () => {
      if (!cancelled) setLoadMap(true);
    };
    // Keep MapLibre off the first paint. The poster stays until the visitor scrolls or touches.
    window.addEventListener('scroll', arm, { once: true, passive: true });
    window.addEventListener('pointerdown', arm, { once: true, passive: true });
    window.addEventListener('touchstart', arm, { once: true, passive: true });
    return () => {
      cancelled = true;
      window.removeEventListener('scroll', arm);
      window.removeEventListener('pointerdown', arm);
      window.removeEventListener('touchstart', arm);
    };
  }, []);

  useEffect(() => {
    if (reduce) return;
    let frame = 0;
    const read = () => {
      const node = sectionRef.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      target.current = scrollProgress(window.scrollY + rect.top, node.offsetHeight, window.innerHeight, window.scrollY);
      // Le CTA fixe s'efface dès que le hero décolle du bas de l'écran (fin du sticky) :
      // il ne recouvre plus la carte budget de la section suivante.
      setHeroVisible(rect.bottom > window.innerHeight * 0.92);
    };
    const tick = () => {
      const delta = target.current - shown.current;
      shown.current += delta * 0.16;
      if (Math.abs(delta) < 0.0004) shown.current = target.current;
      const nextStop = stopAt(shown.current);
      setStop((current) => (current === nextStop ? current : nextStop));
      if (shown.current !== target.current) frame = requestAnimationFrame(tick);
      else frame = 0;
    };
    const kick = () => {
      read();
      if (!frame) frame = requestAnimationFrame(tick);
    };
    kick();
    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', kick);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', kick);
      window.removeEventListener('resize', kick);
    };
  }, [reduce]);

  const heldStop = useRef<FlightStopId>('coast');
  if (stop) heldStop.current = stop;
  const activeStop = reduce ? 'coast' : stop ?? heldStop.current;

  useEffect(() => {
    if (shown.current < 0.02) return;
    const spec = FLIGHT_STOPS.find((item) => item.id === activeStop);
    if (!spec) return;
    const zone = zones.find((entry) => entry.slug === spec.zoneSlug);
    if (!zone) return;
    writeVisitorIntent({
      zone: zone.slug,
      maZone: zone.country === 'MA' ? zone.slug : undefined,
      aeZone: zone.country === 'AE' ? zone.slug : undefined
    });
  }, [activeStop, zones]);

  useEffect(() => {
    document.body.classList.toggle('has-hero-cta', heroVisible && !reduce);
    return () => document.body.classList.remove('has-hero-cta');
  }, [heroVisible, reduce]);
  const active = useMemo(() => {
    const spec = FLIGHT_STOPS.find((item) => item.id === (activeStop ?? 'coast')) ?? FLIGHT_STOPS[0];
    return zones.find((zone) => zone.slug === spec.zoneSlug) ?? zones.find((zone) => zone.country === (spec.id === 'dubai' || spec.id === 'emirates' ? 'AE' : 'MA'));
  }, [activeStop, zones]);

  const area = active ? areaForBudget(budget, code, active, rates) : 0;
  const median = active ? medianInCurrency(active, code, rates) : 0;

  function onBudget(next: number) {
    setBudget(next);
    writeVisitorIntent({ budget: next, currency: code });
  }

  const stopTitle = (id: FlightStopId) => t[id];

  const card = active ? (
    <aside
      className={`w-full rounded-[22px] border border-[#E7E3DC] bg-white px-3 py-2.5 shadow-card transition-all duration-500 md:max-w-xs md:px-4 md:py-3 ${
        stop || reduce ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0'
      }`}
      style={{ viewTransitionName: active ? `zone-${active.slug}` : undefined }}
    >
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">{activeStop ? stopTitle(activeStop) : ''}</p>
      <p className="mt-0.5 text-sm font-semibold">{active.name[locale]}</p>
      <p className="mt-1.5 font-display text-[clamp(1.8rem,5vw,2.6rem)] font-semibold leading-none tracking-tight">
        <AnimatedFigure value={Math.round(area)} locale={locale} />
        <span className="ms-1.5 align-top text-sm text-[#5C5852]">m²</span>
      </p>
      <p className="mt-1 text-sm tabular-nums text-[#5C5852]">
        <AnimatedFigure value={Math.round(median)} locale={locale} /> {code}/m²
      </p>
      <SourcePill
        label={sourceLabel(active, locale)}
        detail={`${provenanceLabel(active, locale)} · ${t.sample} ${active.sampleCount}`}
      />
    </aside>
  ) : null;

  return (
    <section ref={sectionRef} className={`relative bg-[#d7e4ee] ${reduce ? '' : 'h-[460vh]'}`}>
      <div className={`relative overflow-hidden ${reduce ? 'min-h-[100svh]' : 'sticky top-0 h-[100svh]'}`}>
        <Image src={POSTER} alt="" fill priority fetchPriority="high" quality={50} sizes="100vw" className={`object-cover transition-opacity duration-700 ${mapReady ? 'opacity-0' : 'opacity-100'}`} />
        {loadMap && !reduce ? (
          <div className={`absolute inset-0 transition-opacity duration-700 ${mapReady ? 'opacity-100' : 'opacity-0'}`}>
            <FlightMap progressRef={shown} onReady={() => setMapReady(true)} />
          </div>
        ) : null}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(250,249,246,0.08)_0%,rgba(17,17,17,0.02)_46%,rgba(17,17,17,0.16)_100%)]" />

        <div className="relative mx-auto flex h-full max-w-[1180px] flex-col justify-end px-3 pb-[calc(6.6rem+env(safe-area-inset-bottom))] pt-20 md:justify-end md:px-8 md:pb-10 md:pt-24">
          <div className="grid items-end gap-2 md:grid-cols-[minmax(0,26rem)_minmax(12rem,16rem)] md:justify-between md:gap-4">
            <div className="rounded-[22px] border border-[#E7E3DC] bg-[#FAF9F6] px-3.5 py-3 shadow-card md:px-5 md:py-4">
              <h1 className={`font-display text-[clamp(1.45rem,4.2vw,2.35rem)] font-semibold tracking-tight text-ink ${locale === 'ar' ? 'leading-[1.3]' : 'leading-[1.05]'}`}>
                {t.before} <em className="font-editorial">{t.accent}</em>
              </h1>
              <div className="mt-2.5">
                <HeroSearch locale={locale} zones={searchZones} placeholder={t.search} compact />
              </div>
              <label className="mt-2.5 block">
                <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">{t.budget}</span>
                <p className="mt-0.5 font-display text-2xl font-semibold tracking-tight">
                  <AnimatedFigure value={budget} locale={locale} />
                  <span className="ms-2 text-sm text-[#5C5852]">{code}</span>
                </p>
                <input
                  type="range"
                  min={Math.round(convert(800_000, 'MAD', code, rates))}
                  max={Math.round(convert(20_000_000, 'MAD', code, rates))}
                  step={Math.round(convert(50_000, 'MAD', code, rates))}
                  value={budget}
                  onChange={(event) => onBudget(Number(event.target.value))}
                  className="tivela-range mt-1 w-full"
                  aria-label={t.budget}
                />
              </label>
              <div className="mt-2 hidden flex-wrap gap-2 md:flex">
                <a href="#budget" className="btn-primary">
                  {t.primary}
                </a>
                <a href="#cout" className="inline-flex min-h-11 items-center whitespace-nowrap rounded-full border border-[#E7E3DC] bg-white px-4 text-sm font-semibold">
                  {t.secondary}
                </a>
              </div>
            </div>
            <div className="md:justify-self-end md:self-end">{card}</div>
          </div>
        </div>
      </div>

      {reduce ? (
        <div className="mx-auto grid max-w-[1180px] gap-3 px-4 py-8 md:grid-cols-2 md:px-8">
          {FLIGHT_STOPS.map((item) => {
            const zone = zones.find((entry) => entry.slug === item.zoneSlug);
            if (!zone) return null;
            const stopArea = areaForBudget(budget, code, zone, rates);
            return (
              <article key={item.id} className="rounded-[28px] border border-[#E7E3DC] bg-white p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">{stopTitle(item.id)}</p>
                <p className="mt-1 font-semibold">{zone.name[locale]}</p>
                <p className="mt-3 font-display text-4xl font-semibold">
                  {Math.round(stopArea)} <span className="text-lg text-[#5C5852]">m²</span>
                </p>
                <SourcePill label={sourceLabel(zone, locale)} detail={`${zone.source ? provenanceLabel(zone, locale) : ''} · ${t.sample} ${zone.sampleCount}`} />
              </article>
            );
          })}
        </div>
      ) : null}

      <div className={`fixed inset-x-0 bottom-[calc(3.75rem+env(safe-area-inset-bottom))] z-40 px-4 transition-opacity duration-300 md:hidden ${heroVisible ? '' : 'pointer-events-none opacity-0'}`}>
        <a href="#budget" className="btn-primary flex w-full justify-center shadow-card">
          {t.primary}
        </a>
      </div>
    </section>
  );
}
