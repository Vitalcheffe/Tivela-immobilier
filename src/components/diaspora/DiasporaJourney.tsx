'use client';

import { useEffect, useMemo, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { MixedHeading } from '@/components/ui/MixedHeading';
import { useCurrency } from '@/components/providers/CurrencyProvider';
import { acquisitionQuote } from '@/lib/fees/schedule';
import { formatNumber } from '@/lib/currency';
import {
  DIASPORA_STEPS,
  diasporaSource,
  type DiasporaLocale,
  type DiasporaStepId
} from '@/lib/diaspora/protocol';
import {
  diasporaProgressPct,
  readLocalDiasporaProgress,
  writeLocalDiasporaProgress,
  type DiasporaProgress
} from '@/lib/diaspora/progress';
import { rankZonesForBudget, zonesForCorridor, type DiasporaZoneRow } from '@/lib/diaspora/zones';
import { authedFetch } from '@/lib/workspace-api';
import { getIpaiAnchor } from '@/data/ipai-anchors';

const COPY = {
  fr: {
    eyebrow: 'Diaspora',
    title: 'Acheter depuis',
    accent: 'l’étranger',
    progress: 'Progression',
    budget: 'Budget',
    corridor: 'Corridor',
    both: 'Maroc et EAU',
    morocco: 'Maroc',
    uae: 'Émirats',
    zonesEmpty: 'Aucune zone publiée pour ce corridor.',
    median: 'Médiane',
    sample: 'n',
    yield: 'Rendement brut',
    area: 'm² avec ce budget',
    ipai: 'IPAI ville',
    price: 'Prix du bien',
    fees: 'Frais',
    total: 'Total',
    done: 'Étape faite',
    next: 'Étape suivante',
    back: 'Étape précédente',
    source: 'Source',
    signed: 'Compte acheteur : la checklist est aussi dans l’espace.',
    local: 'Progression gardée sur cet appareil.',
    indicative: 'indicatif',
    pick: 'Retenir'
  },
  en: {
    eyebrow: 'Diaspora',
    title: 'Buying from',
    accent: 'abroad',
    progress: 'Progress',
    budget: 'Budget',
    corridor: 'Corridor',
    both: 'Morocco and UAE',
    morocco: 'Morocco',
    uae: 'Emirates',
    zonesEmpty: 'No published zone for this corridor.',
    median: 'Median',
    sample: 'n',
    yield: 'Gross yield',
    area: 'sqm with this budget',
    ipai: 'City IPAI',
    price: 'Property price',
    fees: 'Fees',
    total: 'Total',
    done: 'Step done',
    next: 'Next step',
    back: 'Previous step',
    source: 'Source',
    signed: 'Buyer account: the checklist is also in the workspace.',
    local: 'Progress kept on this device.',
    indicative: 'indicative',
    pick: 'Keep'
  },
  ar: {
    eyebrow: 'الجالية',
    title: 'الشراء من',
    accent: 'الخارج',
    progress: 'التقدم',
    budget: 'الميزانية',
    corridor: 'الممر',
    both: 'المغرب والإمارات',
    morocco: 'المغرب',
    uae: 'الإمارات',
    zonesEmpty: 'لا منطقة منشورة لهذا الممر.',
    median: 'الوسيط',
    sample: 'العينة',
    yield: 'العائد الخام',
    area: 'م² بهذه الميزانية',
    ipai: 'مؤشر المدينة',
    price: 'ثمن العقار',
    fees: 'الرسوم',
    total: 'المجموع',
    done: 'المرحلة منجزة',
    next: 'المرحلة التالية',
    back: 'المرحلة السابقة',
    source: 'المصدر',
    signed: 'حساب المشتري: القائمة موجودة أيضاً في المساحة.',
    local: 'التقدم محفوظ على هذا الجهاز.',
    indicative: 'استرشادي',
    pick: 'اعتماد'
  }
} as const;

export function DiasporaJourney({
  locale,
  zones
}: {
  locale: DiasporaLocale;
  zones: DiasporaZoneRow[];
}) {
  const copy = COPY[locale];
  const { rates } = useCurrency();
  const [progress, setProgress] = useState<DiasporaProgress>(() => readLocalDiasporaProgress());
  const [stepId, setStepId] = useState<DiasporaStepId>('budget');
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    setProgress(readLocalDiasporaProgress());
    let alive = true;
    (async () => {
      const res = await authedFetch('/api/workspace/diaspora');
      if (!alive || !res || !res.ok) return;
      const json = (await res.json()) as { progress?: unknown };
      if (json.progress) {
        const remote = writeLocalDiasporaProgress(json.progress as DiasporaProgress);
        setProgress(remote);
        setSignedIn(true);
      } else {
        setSignedIn(true);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  function persist(next: DiasporaProgress) {
    const saved = writeLocalDiasporaProgress(next);
    setProgress(saved);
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
      ? acquisitionQuote(selected.country, selected.city, selected.country === 'AE' ? convertPrice(price, progress.currency, 'AED', rates) : convertPrice(price, progress.currency, 'MAD', rates))
      : null;
  const pct = diasporaProgressPct(progress);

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

  return (
    <div className="bg-[#FAF9F6] text-[#111111]">
      <div className="mx-auto max-w-[1120px] px-4 py-10 md:px-8 md:py-14">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C5852]">{copy.eyebrow}</p>
        <MixedHeading
          as="h1"
          before={copy.title}
          accent={copy.accent}
          className="mt-3 text-4xl leading-[1.05] md:text-6xl"
          accentClassName="text-[#111111]"
        />
        <p className="mt-4 text-sm text-[#5C5852]">{signedIn ? copy.signed : copy.local}</p>

        <div className="mt-8 flex items-center justify-between gap-4">
          <p className="text-sm font-semibold">
            {copy.progress} {pct}%
          </p>
          <div className="h-1.5 flex-1 bg-[#E7E3DC]">
            <div className="h-1.5 bg-[#111111]" style={{ width: `${pct}%` }} />
          </div>
        </div>

        <ol className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-7">
          {DIASPORA_STEPS.map((item) => {
            const active = item.id === step.id;
            const done = progress.completed.includes(item.id);
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => setStepId(item.id)}
                  className={`flex min-h-11 w-full flex-col rounded-[20px] border px-3 py-3 text-start ${
                    active ? 'border-[#111111] bg-[#111111] text-white' : 'border-[#E7E3DC] bg-white'
                  }`}
                >
                  <span className="text-[11px] font-semibold">{item.index}</span>
                  <span className="mt-1 text-xs font-semibold leading-4">{item.title[locale]}</span>
                  {done ? <span className="mt-1 text-[10px] uppercase tracking-[0.12em]">{copy.done}</span> : null}
                </button>
              </li>
            );
          })}
        </ol>

        <section className="mt-8 rounded-[28px] border border-[#E7E3DC] bg-white p-5 md:p-8">
          <h2 className="font-display text-3xl">{step.title[locale]}</h2>

          {step.id === 'budget' ? (
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              <label className="text-sm">
                {copy.budget}
                <input
                  type="number"
                  min={0}
                  value={progress.budget ?? ''}
                  onChange={(event) => persist({ ...progress, budget: Number(event.target.value) || null })}
                  className="mt-2 min-h-11 w-full rounded-full border border-[#E7E3DC] px-4"
                />
              </label>
              <label className="text-sm">
                {progress.currency}
                <select
                  value={progress.currency}
                  onChange={(event) =>
                    persist({ ...progress, currency: event.target.value as DiasporaProgress['currency'] })
                  }
                  className="mt-2 min-h-11 w-full rounded-full border border-[#E7E3DC] px-4"
                >
                  {['MAD', 'AED', 'EUR', 'USD'].map((code) => (
                    <option key={code} value={code}>
                      {code}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-sm">
                {copy.corridor}
                <select
                  value={progress.corridor}
                  onChange={(event) =>
                    persist({ ...progress, corridor: event.target.value as DiasporaProgress['corridor'] })
                  }
                  className="mt-2 min-h-11 w-full rounded-full border border-[#E7E3DC] px-4"
                >
                  <option value="both">{copy.both}</option>
                  <option value="MA">{copy.morocco}</option>
                  <option value="AE">{copy.uae}</option>
                </select>
              </label>
            </div>
          ) : null}

          {step.id === 'zone' ? (
            <div className="mt-6">
              {ranked.length === 0 ? (
                <p className="text-sm text-[#5C5852]">{copy.zonesEmpty}</p>
              ) : (
                <ul className="divide-y divide-[#E7E3DC] border-y border-[#E7E3DC]">
                  {ranked.slice(0, 12).map((zone) => {
                    const ipai = zone.country === 'MA' ? getIpaiAnchor(zone.city) : null;
                    return (
                      <li key={zone.slug} className="flex flex-col gap-2 py-4 md:flex-row md:items-center md:justify-between">
                        <div>
                          <p className="font-semibold">
                            {zone.name[locale]} · {zone.cityLabel[locale]}
                          </p>
                          <p className="mt-1 text-sm text-[#5C5852]">
                            {copy.median} {formatNumber(zone.medianPricePerSqm, locale)} {zone.currency}/m² · {copy.sample}{' '}
                            {zone.sampleCount} · {copy.yield} {zone.grossYieldPct}% · {copy.indicative}
                            {zone.areaSqm != null ? ` · ${zone.areaSqm} ${copy.area}` : ''}
                            {ipai ? ` · ${copy.ipai} ${ipai.yoyPct ?? '—'}% ${ipai.period}` : ''}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <Link
                            href={`/marche/${zone.city}/${zone.slug}`}
                            className="inline-flex min-h-11 items-center rounded-full border border-[#E7E3DC] px-4 text-sm font-semibold"
                          >
                            {zone.name[locale]}
                          </Link>
                          <button
                            type="button"
                            onClick={() => persist({ ...progress, zoneSlug: zone.slug, price: progress.price ?? progress.budget })}
                            className={`inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold ${
                              progress.zoneSlug === zone.slug ? 'bg-[#111111] text-white' : 'border border-[#E7E3DC]'
                            }`}
                          >
                            {copy.pick}
                          </button>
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
              <label className="text-sm">
                {copy.price}
                <input
                  type="number"
                  min={0}
                  value={price ?? ''}
                  onChange={(event) => persist({ ...progress, price: Number(event.target.value) || null })}
                  className="mt-2 min-h-11 w-full max-w-sm rounded-full border border-[#E7E3DC] px-4"
                />
              </label>
              {quote && quote.lines.length === 0 ? (
                <p className="mt-4 text-sm text-[#5C5852]">{quote.sourceNote[locale]}</p>
              ) : quote ? (
                <ul className="mt-5 divide-y divide-[#E7E3DC] border-y border-[#E7E3DC] text-sm">
                  {quote.lines.map((line) => (
                    <li key={line.id} className="flex justify-between gap-4 py-3">
                      <span>{line.label[locale]}</span>
                      <span className="font-semibold">
                        {formatNumber(line.amount, locale)} {quote.currency}
                      </span>
                    </li>
                  ))}
                  <li className="flex justify-between gap-4 py-3 font-semibold">
                    <span>
                      {copy.total} · {copy.indicative}
                    </span>
                    <span>
                      {formatNumber(quote.totalAcquisition, locale)} {quote.currency}
                    </span>
                  </li>
                </ul>
              ) : (
                <p className="mt-4 text-sm text-[#5C5852]">{copy.zonesEmpty}</p>
              )}
            </div>
          ) : null}

          <ul className="mt-6 space-y-4">
            {step.facts.map((fact) => {
              const source = diasporaSource(fact.sourceId);
              return (
                <li key={fact.id} className="text-sm leading-6 text-[#5C5852]">
                  <p>{fact.text[locale]}</p>
                  {source ? (
                    <a
                      href={source.href}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1 inline-flex min-h-11 items-center text-xs font-semibold underline underline-offset-4"
                    >
                      {copy.source} · {source.label[locale]} · {source.dated}
                    </a>
                  ) : null}
                </li>
              );
            })}
          </ul>

          <ul className="mt-6 space-y-3">
            {step.checks.map((check) => (
              <li key={check.id}>
                <label className="flex min-h-11 items-start gap-3 text-sm">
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
              <Link
                key={link.href}
                href={link.href}
                className="inline-flex min-h-11 items-center rounded-full border border-[#E7E3DC] px-4 text-sm font-semibold"
              >
                {link.label[locale]}
              </Link>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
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
                onClick={() => setStepId(DIASPORA_STEPS[step.index - 2]!.id)}
                className="inline-flex min-h-11 items-center rounded-full border border-[#E7E3DC] px-5 text-sm font-semibold"
              >
                {copy.back}
              </button>
            ) : null}
            {step.index < 7 ? (
              <button
                type="button"
                onClick={() => setStepId(DIASPORA_STEPS[step.index]!.id)}
                className="inline-flex min-h-11 items-center rounded-full border border-[#E7E3DC] px-5 text-sm font-semibold"
              >
                {copy.next}
              </button>
            ) : null}
          </div>
        </section>
      </div>
    </div>
  );
}

function convertPrice(
  amount: number,
  from: DiasporaProgress['currency'],
  to: 'MAD' | 'AED',
  rates: ReturnType<typeof useCurrency>['rates']
): number {
  if (from === to) return amount;
  const usd = amount / (rates[from] || 1);
  return usd * (rates[to] || 1);
}
