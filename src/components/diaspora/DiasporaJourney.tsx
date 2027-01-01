'use client';

import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { TransitionLink } from '@/components/navigation/TransitionLink';
import { MixedHeading } from '@/components/ui/MixedHeading';
import { LocaleNumberField } from '@/components/ui/LocaleNumberField';
import { useCurrency } from '@/components/providers/CurrencyProvider';
import { AnimatedFigure } from '@/components/arguments/AnimatedFigure';
import { SourcePill } from '@/components/arguments/SourcePill';
import { acquisitionQuote } from '@/lib/fees/schedule';
import { convert } from '@/lib/currency';
import { observationWindowLabel, zoneSourceLabel } from '@/lib/market/provenance';
import { zonePathOf } from '@/lib/market/zone-label';
import { EDITORIAL_SPRING } from '@/components/motion/ease';
import {
  DIASPORA_STEPS,
  diasporaSource,
  type DiasporaLocale,
  type DiasporaStepId
} from '@/lib/diaspora/protocol';
import {
  diasporaProgressPct,
  EMPTY_DIASPORA_PROGRESS,
  readLocalDiasporaProgress,
  writeLocalDiasporaProgress,
  type DiasporaProgress
} from '@/lib/diaspora/progress';
import {
  rankZonesForBudget,
  zoneProvenanceInput,
  zonesForCorridor,
  type DiasporaZoneRow
} from '@/lib/diaspora/zones';
import { authedFetch } from '@/lib/workspace-api';
import { publishedIpaiForCity } from '@/data/ipai-anchors';
import { readVisitorIntent, writeVisitorIntent } from '@/lib/visitor-intent';

const COPY = {
  fr: {
    eyebrow: 'Diaspora',
    title: 'Acheter depuis',
    accent: 'l’étranger',
    budget: 'Budget',
    corridor: 'Corridor',
    both: 'Maroc et EAU',
    morocco: 'Maroc',
    uae: 'Émirats',
    zonesEmpty: 'Aucune zone publiée pour ce corridor.',
    area: 'm²',
    price: 'Prix du bien',
    total: 'Total',
    done: 'Étape faite',
    next: 'Suivante',
    back: 'Précédente',
    pick: 'Retenir',
    kept: 'Retenue',
    sample: 'n'
  },
  en: {
    eyebrow: 'Diaspora',
    title: 'Buying from',
    accent: 'abroad',
    budget: 'Budget',
    corridor: 'Corridor',
    both: 'Morocco and UAE',
    morocco: 'Morocco',
    uae: 'Emirates',
    zonesEmpty: 'No published zone for this corridor.',
    area: 'sqm',
    price: 'Property price',
    total: 'Total',
    done: 'Step done',
    next: 'Next',
    back: 'Back',
    pick: 'Keep',
    kept: 'Kept',
    sample: 'n'
  },
  ar: {
    eyebrow: 'الجالية',
    title: 'الشراء من',
    accent: 'الخارج',
    budget: 'الميزانية',
    corridor: 'الممر',
    both: 'المغرب والإمارات',
    morocco: 'المغرب',
    uae: 'الإمارات',
    zonesEmpty: 'لا منطقة منشورة لهذا الممر.',
    area: 'م²',
    price: 'ثمن العقار',
    total: 'المجموع',
    done: 'المرحلة منجزة',
    next: 'التالية',
    back: 'السابقة',
    pick: 'اعتماد',
    kept: 'معتمدة',
    sample: 'العينة'
  }
} as const;

const LEAD_FACT: Record<DiasporaStepId, string> = {
  budget: 'credit-2026',
  zone: 'ipai-not-price',
  cost: 'dgi-4',
  legal: 'title-force',
  procuration: 'law-69-16',
  signing: 'register-30',
  after: 'retransfer'
};

function shortSource(zone: DiasporaZoneRow, locale: DiasporaLocale): string {
  const day = zone.observationEnd?.slice(0, 10) || zone.updatedAt?.slice(0, 10);
  const label =
    zone.country === 'AE'
      ? locale === 'en'
        ? 'Dubai aggregate'
        : locale === 'ar'
          ? 'تجميع دبي'
          : 'Agrégat Dubaï'
      : locale === 'en'
        ? 'Neighbourhood aggregate'
        : locale === 'ar'
          ? 'تجميع الحي'
          : 'Agrégat de quartier';
  return day ? `${label} · ${day}` : label;
}

export function DiasporaJourney({
  locale,
  zones
}: {
  locale: DiasporaLocale;
  zones: DiasporaZoneRow[];
}) {
  const copy = COPY[locale];
  const { rates } = useCurrency();
  const reduce = useReducedMotion();
  const [progress, setProgress] = useState<DiasporaProgress>(EMPTY_DIASPORA_PROGRESS);
  const [stepId, setStepId] = useState<DiasporaStepId>('budget');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    document.body.classList.add('has-sticky-bar');
    return () => document.body.classList.remove('has-sticky-bar');
  }, []);

  useEffect(() => {
    const local = readLocalDiasporaProgress();
    const intent = readVisitorIntent();
    const seeded =
      !local.budget && intent
        ? writeLocalDiasporaProgress({ ...local, budget: intent.budget, currency: intent.currency })
        : local;
    setProgress(seeded);
    setReady(true);
    let alive = true;
    (async () => {
      const res = await authedFetch('/api/workspace/diaspora');
      if (!alive || !res || !res.ok) return;
      const json = (await res.json()) as { progress?: unknown };
      if (json.progress) {
        setProgress(writeLocalDiasporaProgress(json.progress as DiasporaProgress));
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  function persist(next: DiasporaProgress) {
    const saved = writeLocalDiasporaProgress(next);
    setProgress(saved);
    if (saved.budget) {
      writeVisitorIntent({ budget: saved.budget, currency: saved.currency, zone: saved.zoneSlug ?? undefined });
    }
    void authedFetch('/api/workspace/diaspora', {
      method: 'POST',
      body: JSON.stringify(saved)
    });
  }

  const step = DIASPORA_STEPS.find((item) => item.id === stepId) ?? DIASPORA_STEPS[0]!;
  const scoped = zonesForCorridor(zones, progress.corridor);
  const ranked = useMemo(
    () => rankZonesForBudget(scoped, progress.budget, progress.currency, rates),
    [scoped, progress.budget, progress.currency, rates]
  );
  const selected = ranked.find((zone) => zone.slug === progress.zoneSlug) ?? null;
  const price = progress.price ?? progress.budget;
  const quote =
    selected && price
      ? acquisitionQuote(
          selected.country,
          selected.city,
          selected.country === 'AE'
            ? convert(price, progress.currency, 'AED', rates)
            : convert(price, progress.currency, 'MAD', rates)
        )
      : null;
  const pct = diasporaProgressPct(progress);
  const leadId =
    step.id === 'cost' && (progress.corridor === 'AE' || selected?.country === 'AE') ? 'dld-4' : LEAD_FACT[step.id];
  const lead = step.facts.find((fact) => fact.id === leadId) ?? step.facts[0];
  const restFacts = step.facts.filter((fact) => fact.id !== lead?.id);
  const corridorCards = useMemo(() => {
    if (!progress.budget) return [];
    const ma = rankZonesForBudget(
      zones.filter((zone) => zone.country === 'MA'),
      progress.budget,
      progress.currency,
      rates
    )[0];
    const ae = rankZonesForBudget(
      zones.filter((zone) => zone.country === 'AE'),
      progress.budget,
      progress.currency,
      rates
    )[0];
    return [ma, ae].filter((zone): zone is NonNullable<typeof zone> => Boolean(zone && zone.areaSqm));
  }, [progress.budget, progress.currency, rates, zones]);

  function toggleStep(id: DiasporaStepId) {
    const done = progress.completed.includes(id);
    persist({
      ...progress,
      completed: done ? progress.completed.filter((item) => item !== id) : [...progress.completed, id]
    });
  }

  function toggleCheck(id: string) {
    const on = progress.checks.includes(id);
    persist({
      ...progress,
      checks: on ? progress.checks.filter((item) => item !== id) : [...progress.checks, id]
    });
  }

  function go(delta: number) {
    const next = DIASPORA_STEPS[step.index - 1 + delta];
    if (next) setStepId(next.id);
  }

  const rangeMin = Math.round(convert(800_000, 'MAD', progress.currency, rates));
  const rangeMax = Math.round(convert(20_000_000, 'MAD', progress.currency, rates));
  const rangeStep = Math.max(1, Math.round(convert(50_000, 'MAD', progress.currency, rates)));

  return (
    <div className="bg-[#FAF9F6] text-[#111111]">
      <div className="mx-auto max-w-[1180px] px-4 pb-[calc(12rem+env(safe-area-inset-bottom))] pt-5 md:px-8 md:pb-16 md:pt-12">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C5852]">{copy.eyebrow}</p>
        <MixedHeading
          as="h1"
          before={copy.title}
          accent={copy.accent}
          className="mt-3 text-[clamp(1.9rem,6vw,4.2rem)] leading-[1.05]"
          accentClassName="text-[#111111]"
        />

        <div className="mt-5 flex items-end justify-between gap-4 md:mt-8">
          <p className="font-display text-[clamp(1.8rem,8vw,4rem)] font-semibold leading-none tracking-tight">
            {ready ? <AnimatedFigure value={pct} locale={locale} /> : 0}
            <span className="ms-1 text-xl text-[#5C5852]">%</span>
          </p>
          <div className="mb-2 h-1.5 flex-1 overflow-hidden rounded-full bg-[#E7E3DC]">
            <motion.div
              className="h-full bg-[#111111]"
              initial={false}
              animate={{ width: `${pct}%` }}
              transition={reduce ? { duration: 0 } : EDITORIAL_SPRING}
            />
          </div>
        </div>

        <ol className="mt-4 flex snap-x snap-mandatory gap-2 overflow-x-auto pb-1 md:mt-6 md:grid md:grid-cols-7 md:overflow-visible">
          {DIASPORA_STEPS.map((item) => {
            const active = item.id === step.id;
            const done = progress.completed.includes(item.id);
            return (
              <li key={item.id} className="min-w-[8.6rem] snap-start md:min-w-0">
                <button
                  type="button"
                  onClick={() => setStepId(item.id)}
                  className={`flex min-h-11 w-full flex-col rounded-[20px] px-3 py-2.5 text-start md:min-h-[4.75rem] md:py-3 ${
                    active ? 'bg-[#111111] text-white' : 'border border-[#E7E3DC] bg-white'
                  }`}
                >
                  <span className="text-[11px] font-semibold tabular-nums">{String(item.index).padStart(2, '0')}</span>
                  <span className="mt-1 text-xs font-semibold leading-4">{item.title[locale]}</span>
                  {done ? <span className="mt-auto pt-2 text-[10px] uppercase tracking-[0.12em]">{copy.done}</span> : null}
                </button>
              </li>
            );
          })}
        </ol>

        <AnimatePresence mode="wait">
          <motion.section
            key={step.id}
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -10 }}
            transition={reduce ? { duration: 0 } : EDITORIAL_SPRING}
            className="mt-4 rounded-[32px] border border-[#E7E3DC] bg-white p-4 shadow-card md:mt-6 md:p-8"
          >
            <h2 className="font-display text-[clamp(1.45rem,4vw,2.8rem)] font-semibold tracking-tight">{step.title[locale]}</h2>

            {step.id === 'budget' ? (
              <div className="mt-4 md:mt-6">
                <label className="block">
                  <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5C5852]">{copy.budget}</span>
                  <p className="mt-2 font-display text-[clamp(2rem,6vw,3.4rem)] font-semibold tracking-tight">
                    {progress.budget ? <AnimatedFigure value={progress.budget} locale={locale} /> : '—'}
                    <span className="ms-2 text-lg text-[#5C5852]">{progress.currency}</span>
                  </p>
                  <div className="mt-3 max-w-sm">
                    <LocaleNumberField
                      value={progress.budget}
                      locale={locale}
                      onChange={(value) => persist({ ...progress, budget: value > 0 ? value : null })}
                      className="input"
                    />
                  </div>
                  {progress.budget ? (
                    <input
                      type="range"
                      min={rangeMin}
                      max={rangeMax}
                      step={rangeStep}
                      value={Math.min(rangeMax, Math.max(rangeMin, progress.budget))}
                      onChange={(event) => persist({ ...progress, budget: Number(event.target.value) })}
                      className="tivela-range mt-3 w-full"
                      aria-label={copy.budget}
                    />
                  ) : null}
                </label>
                <div className="mt-4 flex flex-wrap gap-2">
                  {(['MAD', 'AED', 'EUR', 'USD'] as const).map((currency) => (
                    <button
                      key={currency}
                      type="button"
                      onClick={() => persist({ ...progress, currency })}
                      className={`inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold ${
                        progress.currency === currency ? 'bg-[#111111] text-white' : 'border border-[#E7E3DC] bg-white'
                      }`}
                    >
                      {currency}
                    </button>
                  ))}
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {(
                    [
                      ['both', copy.both],
                      ['MA', copy.morocco],
                      ['AE', copy.uae]
                    ] as const
                  ).map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => persist({ ...progress, corridor: value })}
                      className={`inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold ${
                        progress.corridor === value ? 'bg-[#111111] text-white' : 'border border-[#E7E3DC] bg-white'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                {corridorCards.length > 0 ? (
                  <div className="mt-8 grid gap-4 md:grid-cols-2">
                    {corridorCards.map((zone, index) => (
                      <article key={zone.slug} className="rounded-[28px] bg-[#FAF9F6] p-5">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">
                          {zone.country === 'MA' ? copy.morocco : copy.uae}
                        </p>
                        <p className="mt-2 font-semibold">
                          {zone.name[locale]} · {zone.cityLabel[locale]}
                        </p>
                        <p className="mt-4 font-display text-[clamp(2.8rem,10vw,4.6rem)] font-semibold leading-none tracking-tight">
                          <AnimatedFigure value={zone.areaSqm ?? 0} locale={locale} />
                          <span className="ms-2 align-top text-lg text-[#5C5852]">{copy.area}</span>
                        </p>
                        <p className="mt-3 text-sm tabular-nums text-[#5C5852]">
                          <AnimatedFigure value={Math.round(zone.medianPricePerSqm)} locale={locale} /> {zone.currency}/m²
                          <span className="mx-2">·</span>
                          {copy.sample} {zone.sampleCount}
                        </p>
                        <SourcePill
                          label={shortSource(zone, locale)}
                          detail={`${zoneSourceLabel(zoneProvenanceInput(zone), locale)} ${observationWindowLabel(zoneProvenanceInput(zone), locale)}`}
                        />
                        <span className={`mt-4 block h-1.5 rounded-full ${index === 0 ? 'bg-cobalt' : 'bg-[#E24B7A]'}`} />
                      </article>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : null}

            {step.id === 'zone' ? (
              <div className="mt-6">
                {ranked.length === 0 ? (
                  <p className="text-sm text-[#5C5852]">{copy.zonesEmpty}</p>
                ) : (
                  <ul className="grid gap-3">
                    {ranked.slice(0, 12).map((zone) => {
                      const ipai = zone.country === 'MA' ? publishedIpaiForCity(zone.city) : null;
                      const kept = progress.zoneSlug === zone.slug;
                      return (
                        <li key={zone.slug} className="rounded-[24px] border border-[#E7E3DC] p-4 md:p-5">
                          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                            <div className="min-w-0">
                              <p className="text-xs text-[#5C5852]">{zone.cityLabel[locale]}</p>
                              <p className="mt-1 font-semibold">{zone.name[locale]}</p>
                              {zone.areaSqm != null ? (
                                <p className="mt-3 font-display text-[clamp(2.2rem,8vw,3.4rem)] font-semibold leading-none tracking-tight">
                                  <AnimatedFigure value={zone.areaSqm} locale={locale} />
                                  <span className="ms-2 align-top text-base text-[#5C5852]">{copy.area}</span>
                                </p>
                              ) : null}
                              <p className="mt-3 text-sm tabular-nums text-[#5C5852]">
                                <AnimatedFigure value={Math.round(zone.medianPricePerSqm)} locale={locale} /> {zone.currency}/m²
                                <span className="mx-2">·</span>
                                {copy.sample} {zone.sampleCount}
                                <span className="mx-2">·</span>
                                <AnimatedFigure value={zone.grossYieldPct} locale={locale} digits={1} /> %
                                {ipai?.yoyPct != null ? (
                                  <>
                                    <span className="mx-2">·</span>
                                    IPAI {ipai.period} {ipai.yoyPct} %
                                  </>
                                ) : null}
                              </p>
                              <SourcePill
                                label={shortSource(zone, locale)}
                                detail={`${zoneSourceLabel(zoneProvenanceInput(zone), locale)} ${observationWindowLabel(zoneProvenanceInput(zone), locale)}`}
                              />
                            </div>
                            <div className="flex flex-wrap gap-2">
                              <TransitionLink
                                href={zonePathOf(zone)}
                                className="inline-flex min-h-11 items-center rounded-full border border-[#E7E3DC] px-4 text-sm font-semibold"
                              >
                                {zone.name[locale]}
                              </TransitionLink>
                              <button
                                type="button"
                                onClick={() =>
                                  persist({ ...progress, zoneSlug: zone.slug, price: progress.price ?? progress.budget })
                                }
                                className={`inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold ${
                                  kept ? 'bg-[#111111] text-white' : 'border border-[#E7E3DC]'
                                }`}
                              >
                                {kept ? copy.kept : copy.pick}
                              </button>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            ) : null}

            {step.id === 'cost' ? (
              <div className="mt-6">
                <label className="block max-w-sm">
                  <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5C5852]">{copy.price}</span>
                  <div className="mt-2">
                    <LocaleNumberField
                      value={price}
                      locale={locale}
                      onChange={(value) => persist({ ...progress, price: value > 0 ? value : null })}
                      className="input"
                    />
                  </div>
                </label>
                {quote && quote.lines.length === 0 ? (
                  <p className="mt-4 text-sm text-[#5C5852]">{quote.sourceNote[locale]}</p>
                ) : quote ? (
                  <article className="mt-5 overflow-hidden rounded-[28px] border border-[#E7E3DC]">
                    <div className={`h-1.5 ${selected?.country === 'AE' ? 'bg-[#E24B7A]' : 'bg-cobalt'}`} />
                    <div className="p-5">
                      <ol className="space-y-2">
                        {quote.lines.map((line, index) => (
                          <li
                            key={line.id}
                            className="receipt-line flex items-baseline justify-between gap-3 text-sm"
                            style={{ animationDelay: `${index * 90}ms` }}
                          >
                            <span className="min-w-0 text-[#5C5852]">{line.label[locale]}</span>
                            <span className="shrink-0 whitespace-nowrap font-semibold">
                              <AnimatedFigure value={Math.round(line.amount)} locale={locale} /> {quote.currency}
                            </span>
                          </li>
                        ))}
                      </ol>
                      <div className="mt-4 flex items-end justify-between gap-3 border-t border-[#E7E3DC] pt-4">
                        <span className="font-semibold">{copy.total}</span>
                        <span className="font-display text-[clamp(1.6rem,5vw,2.4rem)] font-semibold tracking-tight">
                          <AnimatedFigure value={Math.round(quote.totalAcquisition)} locale={locale} /> {quote.currency}
                        </span>
                      </div>
                      <SourcePill
                        label={selected?.country === 'AE' ? 'DLD' : 'DGI · ANCFCC'}
                        detail={quote.sourceNote[locale]}
                      />
                    </div>
                  </article>
                ) : (
                  <p className="mt-4 text-sm text-[#5C5852]">{copy.zonesEmpty}</p>
                )}
              </div>
            ) : null}

            {lead ? (
              <div className="mt-6 rounded-[24px] bg-[#FAF9F6] p-5">
                <p className="text-sm leading-6 text-[#111111] md:text-base">{lead.text[locale]}</p>
                <FactSource factSourceId={lead.sourceId} locale={locale} />
              </div>
            ) : null}

            {restFacts.length > 0 ? (
              <ul className="mt-6 space-y-4">
                {restFacts.map((fact) => (
                  <li key={fact.id} className="text-sm leading-6 text-[#5C5852]">
                    <p>{fact.text[locale]}</p>
                    <FactSource factSourceId={fact.sourceId} locale={locale} />
                  </li>
                ))}
              </ul>
            ) : null}

            <ul className="mt-6 space-y-2">
              {step.checks.map((check) => (
                <li key={check.id}>
                  <label className="flex min-h-11 items-start gap-3 rounded-[18px] border border-[#E7E3DC] px-3 py-3 text-sm">
                    <input
                      type="checkbox"
                      checked={progress.checks.includes(check.id)}
                      onChange={() => toggleCheck(check.id)}
                      className="mt-1 h-4 w-4"
                    />
                    <span>{check.label[locale]}</span>
                  </label>
                </li>
              ))}
            </ul>

            <div className="mt-6 flex flex-wrap gap-2">
              {step.links.map((link) => (
                <TransitionLink
                  key={link.href}
                  href={link.href}
                  className="inline-flex min-h-11 items-center rounded-full border border-[#E7E3DC] px-4 text-sm font-semibold"
                >
                  {link.label[locale]}
                </TransitionLink>
              ))}
            </div>

            <div className="mt-8 hidden flex-wrap gap-3 md:flex">
              <button
                type="button"
                onClick={() => toggleStep(step.id)}
                className="inline-flex min-h-11 items-center rounded-full bg-[#111111] px-5 text-sm font-semibold text-white"
              >
                {copy.done}
              </button>
              {step.index > 1 ? (
                <button
                  type="button"
                  onClick={() => go(-1)}
                  className="inline-flex min-h-11 items-center rounded-full border border-[#E7E3DC] px-5 text-sm font-semibold"
                >
                  {copy.back}
                </button>
              ) : null}
              {step.index < 7 ? (
                <button
                  type="button"
                  onClick={() => go(1)}
                  className="inline-flex min-h-11 items-center rounded-full border border-[#E7E3DC] px-5 text-sm font-semibold"
                >
                  {copy.next}
                </button>
              ) : null}
            </div>
          </motion.section>
        </AnimatePresence>
      </div>

      <div
        className="fixed inset-x-0 z-[54] border-t border-[#E7E3DC] bg-white md:hidden"
        style={{ bottom: 'calc(5.35rem + env(safe-area-inset-bottom))' }}
      >
        <div className="flex items-center gap-2 px-3 py-2">
          {step.index > 1 ? (
            <button
              type="button"
              onClick={() => go(-1)}
              className="inline-flex min-h-11 items-center rounded-full border border-[#E7E3DC] px-4 text-sm font-semibold"
            >
              {copy.back}
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => toggleStep(step.id)}
            className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full bg-[#111111] px-4 text-sm font-semibold text-white"
          >
            {copy.done}
          </button>
          {step.index < 7 ? (
            <button
              type="button"
              onClick={() => go(1)}
              className="inline-flex min-h-11 items-center rounded-full border border-[#E7E3DC] px-4 text-sm font-semibold"
            >
              {copy.next}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function FactSource({ factSourceId, locale }: { factSourceId: string; locale: DiasporaLocale }) {
  const source = diasporaSource(factSourceId);
  if (!source) return null;
  return (
    <a
      href={source.href}
      target="_blank"
      rel="noreferrer"
      className="mt-2 inline-flex min-h-11 items-center rounded-full border border-[#E7E3DC] bg-white px-3 text-xs font-semibold"
    >
      {source.label[locale]} · {source.dated}
    </a>
  );
}
