'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { TransitionLink } from '@/components/navigation/TransitionLink';
import { MixedHeading } from '@/components/ui/MixedHeading';
import { LocaleNumberField } from '@/components/ui/LocaleNumberField';
import { WorkspaceAppChrome } from '@/components/layout/WorkspaceAppChrome';
import { useCurrency } from '@/components/providers/CurrencyProvider';
import { AnimatedFigure } from '@/components/arguments/AnimatedFigure';
import { SourcePill } from '@/components/arguments/SourcePill';
import { EDITORIAL_SPRING } from '@/components/motion/ease';
import { convert } from '@/lib/currency';
import { observationWindowLabel, zoneSourceLabel } from '@/lib/market/provenance';
import { publishedIpaiForCity } from '@/data/ipai-anchors';
import { zoneProvenanceInput, type DiasporaZoneRow } from '@/lib/diaspora/zones';
import {
  alertTriggered,
  EMPTY_INVESTOR_DESK,
  readLocalInvestorDesk,
  ticketAreaSqm,
  watchlistRows,
  writeLocalInvestorDesk,
  zonesMeetingYield,
  type InvestorDesk
} from '@/lib/investor/desk';
import { authedFetch } from '@/lib/workspace-api';
import { readVisitorIntent, writeVisitorIntent } from '@/lib/visitor-intent';

type Locale = 'fr' | 'en' | 'ar';

const COPY = {
  fr: {
    eyebrow: 'Investisseur',
    title: 'Ticket, rendement,',
    accent: 'corridor',
    ticket: 'Ticket',
    yield: 'Rendement cible',
    watch: 'Veille corridor',
    add: 'Ajouter',
    remove: 'Retirer',
    emptyWatch: 'Aucune zone en veille.',
    emptyZones: 'Aucune zone publiée.',
    area: 'm²',
    memos: 'Mémos gardés',
    saveMemo: 'Garder le mémo',
    noMemo: 'Aucun mémo gardé.',
    alerts: 'Alertes',
    addAlert: 'Alerte rendement',
    noAlert: 'Aucune alerte.',
    triggered: 'seuil atteint',
    buyer: 'Espace acheteur',
    memo: 'Mémo public',
    invest: 'Calculateur',
    morocco: 'Maroc',
    uae: 'Émirats',
    sample: 'n',
    pending: 'Le bureau reste sur cet appareil.'
  },
  en: {
    eyebrow: 'Investor',
    title: 'Ticket, yield,',
    accent: 'corridor',
    ticket: 'Ticket',
    yield: 'Target yield',
    watch: 'Corridor watch',
    add: 'Add',
    remove: 'Remove',
    emptyWatch: 'No watched zone.',
    emptyZones: 'No published zone.',
    area: 'sqm',
    memos: 'Saved memos',
    saveMemo: 'Save memo',
    noMemo: 'No saved memo.',
    alerts: 'Alerts',
    addAlert: 'Yield alert',
    noAlert: 'No alert.',
    triggered: 'threshold met',
    buyer: 'Buyer workspace',
    memo: 'Public memo',
    invest: 'Calculator',
    morocco: 'Morocco',
    uae: 'Emirates',
    sample: 'n',
    pending: 'The desk stays on this device.'
  },
  ar: {
    eyebrow: 'المستثمر',
    title: 'التذكرة والعائد',
    accent: 'والممر',
    ticket: 'التذكرة',
    yield: 'العائد المستهدف',
    watch: 'مراقبة الممر',
    add: 'إضافة',
    remove: 'إزالة',
    emptyWatch: 'لا منطقة قيد المراقبة.',
    emptyZones: 'لا منطقة منشورة.',
    area: 'م²',
    memos: 'المذكرات المحفوظة',
    saveMemo: 'حفظ المذكرة',
    noMemo: 'لا مذكرة محفوظة.',
    alerts: 'التنبيهات',
    addAlert: 'تنبيه العائد',
    noAlert: 'لا تنبيه.',
    triggered: 'بلغ الحد',
    buyer: 'مساحة المشتري',
    memo: 'المذكرة العامة',
    invest: 'الحاسبة',
    morocco: 'المغرب',
    uae: 'الإمارات',
    sample: 'العينة',
    pending: 'يبقى المكتب على هذا الجهاز.'
  }
} as const;

function shortSource(zone: DiasporaZoneRow, locale: Locale): string {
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

export function InvestorWorkspace({ locale, zones }: { locale: string; zones: DiasporaZoneRow[] }) {
  const loc: Locale = locale === 'en' || locale === 'ar' ? locale : 'fr';
  const copy = COPY[loc];
  const { rates } = useCurrency();
  const reduce = useReducedMotion();
  const [desk, setDesk] = useState<InvestorDesk>(EMPTY_INVESTOR_DESK);
  const [pick, setPick] = useState(zones[0]?.slug ?? '');
  const [pending, setPending] = useState(false);

  useEffect(() => {
    document.body.classList.add('has-sticky-bar');
    return () => document.body.classList.remove('has-sticky-bar');
  }, []);

  useEffect(() => {
    const local = readLocalInvestorDesk();
    const intent = readVisitorIntent();
    if (!local.ticket && intent) {
      setDesk(writeLocalInvestorDesk({ ...local, ticket: intent.budget, currency: intent.currency }));
    } else {
      setDesk(local);
    }
    let alive = true;
    (async () => {
      const res = await authedFetch('/api/workspace/investor');
      if (!alive || !res) return;
      if (res.ok) {
        const json = (await res.json()) as { desk?: unknown; pending_migration?: boolean };
        if (json.pending_migration) setPending(true);
        if (json.desk) setDesk(writeLocalInvestorDesk(json.desk as InvestorDesk));
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  function persist(next: InvestorDesk) {
    const saved = writeLocalInvestorDesk(next);
    setDesk(saved);
    if (saved.ticket) writeVisitorIntent({ budget: saved.ticket, currency: saved.currency });
    void authedFetch('/api/workspace/investor', { method: 'POST', body: JSON.stringify(saved) }).then((res) => {
      if (res?.ok) {
        void res.json().then((json: { pending_migration?: boolean }) => {
          if (json.pending_migration) setPending(true);
        });
      }
    });
  }

  const watched = useMemo(() => watchlistRows(desk, zones), [desk, zones]);
  const matching = zonesMeetingYield(zones, desk.targetYieldPct);
  const bySlug = useMemo(() => new Map(zones.map((zone) => [zone.slug, zone])), [zones]);
  const corridorCards = useMemo(() => {
    if (!desk.ticket) return [];
    const score = (zone: DiasporaZoneRow) => ticketAreaSqm(desk.ticket!, desk.currency, zone, rates);
    const ma = [...zones.filter((zone) => zone.country === 'MA')].sort((a, b) => score(b) - score(a))[0];
    const ae = [...zones.filter((zone) => zone.country === 'AE')].sort((a, b) => score(b) - score(a))[0];
    return [ma, ae].filter((zone): zone is DiasporaZoneRow => Boolean(zone));
  }, [desk.currency, desk.ticket, rates, zones]);

  const rangeMin = Math.round(convert(800_000, 'MAD', desk.currency, rates));
  const rangeMax = Math.round(convert(20_000_000, 'MAD', desk.currency, rates));
  const rangeStep = Math.max(1, Math.round(convert(50_000, 'MAD', desk.currency, rates)));

  function addWatch() {
    if (!pick || desk.watchlist.includes(pick)) return;
    persist({ ...desk, watchlist: [...desk.watchlist, pick] });
  }

  return (
    <WorkspaceAppChrome roleLabel={copy.eyebrow}>
      <div className="bg-[#FAF9F6] text-[#111111]">
        <div className="mx-auto max-w-[1180px] px-4 pb-[calc(8rem+env(safe-area-inset-bottom))] pt-6 md:px-8 md:pb-16 md:pt-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C5852]">{copy.eyebrow}</p>
          <MixedHeading
            as="h1"
            before={copy.title}
            accent={copy.accent}
            className="mt-3 text-[clamp(2.1rem,5vw,3.6rem)] leading-[1.05]"
            accentClassName="text-[#111111]"
          />
          {pending ? <p className="mt-3 text-sm text-[#5C5852]">{copy.pending}</p> : null}

          <div className="mt-6 flex flex-wrap gap-2">
            <TransitionLink href="/workspace/acheteur" className="inline-flex min-h-11 items-center rounded-full border border-[#E7E3DC] bg-white px-4 text-sm font-semibold">
              {copy.buyer}
            </TransitionLink>
            <TransitionLink href="/memo" className="inline-flex min-h-11 items-center rounded-full border border-[#E7E3DC] bg-white px-4 text-sm font-semibold">
              {copy.memo}
            </TransitionLink>
            <TransitionLink href="/investir" className="inline-flex min-h-11 items-center rounded-full border border-[#E7E3DC] bg-white px-4 text-sm font-semibold">
              {copy.invest}
            </TransitionLink>
          </div>

          <section className="mt-8 rounded-[32px] border border-[#E7E3DC] bg-white p-4 shadow-card md:p-8">
            <label className="block">
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5C5852]">{copy.ticket}</span>
              <p className="mt-2 font-display text-[clamp(2.2rem,7vw,3.8rem)] font-semibold tracking-tight">
                {desk.ticket ? <AnimatedFigure value={desk.ticket} locale={loc} /> : '—'}
                <span className="ms-2 text-lg text-[#5C5852]">{desk.currency}</span>
              </p>
              <div className="mt-3 max-w-sm">
                <LocaleNumberField
                  value={desk.ticket}
                  locale={loc}
                  onChange={(value) => persist({ ...desk, ticket: value > 0 ? value : null })}
                  className="input"
                />
              </div>
              {desk.ticket ? (
                <input
                  type="range"
                  min={rangeMin}
                  max={rangeMax}
                  step={rangeStep}
                  value={Math.min(rangeMax, Math.max(rangeMin, desk.ticket))}
                  onChange={(event) => persist({ ...desk, ticket: Number(event.target.value) })}
                  className="tivela-range mt-3 w-full"
                  aria-label={copy.ticket}
                />
              ) : null}
            </label>
            <div className="mt-4 flex flex-wrap gap-2">
              {(['MAD', 'AED', 'EUR', 'USD'] as const).map((currency) => (
                <button
                  key={currency}
                  type="button"
                  onClick={() => persist({ ...desk, currency })}
                  className={`inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold ${
                    desk.currency === currency ? 'bg-[#111111] text-white' : 'border border-[#E7E3DC] bg-white'
                  }`}
                >
                  {currency}
                </button>
              ))}
            </div>
            <label className="mt-6 block max-w-xs">
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5C5852]">{copy.yield}</span>
              <p className="mt-2 font-display text-3xl font-semibold tracking-tight">
                {desk.targetYieldPct != null ? (
                  <>
                    <AnimatedFigure value={desk.targetYieldPct} locale={loc} digits={1} /> %
                  </>
                ) : (
                  '—'
                )}
              </p>
              <div className="mt-2">
                <LocaleNumberField
                  value={desk.targetYieldPct}
                  locale={loc}
                  digits={1}
                  onChange={(value) => persist({ ...desk, targetYieldPct: value > 0 ? value : null })}
                  className="input"
                />
              </div>
            </label>
          </section>

          {corridorCards.length > 0 ? (
            <section className="mt-6 grid gap-4 md:grid-cols-2">
              {corridorCards.map((zone, index) => {
                const area = Math.round(ticketAreaSqm(desk.ticket!, desk.currency, zone, rates));
                return (
                  <motion.article
                    key={zone.slug}
                    initial={reduce ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={reduce ? { duration: 0 } : EDITORIAL_SPRING}
                    className="rounded-[28px] border border-[#E7E3DC] bg-white p-5 shadow-card"
                  >
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">
                      {zone.country === 'MA' ? copy.morocco : copy.uae}
                    </p>
                    <p className="mt-2 font-semibold">
                      {zone.name[loc]} · {zone.cityLabel[loc]}
                    </p>
                    <p className="mt-4 font-display text-[clamp(2.8rem,10vw,4.6rem)] font-semibold leading-none tracking-tight">
                      <AnimatedFigure value={area} locale={loc} />
                      <span className="ms-2 align-top text-lg text-[#5C5852]">{copy.area}</span>
                    </p>
                    <p className="mt-3 text-sm tabular-nums text-[#5C5852]">
                      <AnimatedFigure value={Math.round(zone.medianPricePerSqm)} locale={loc} /> {zone.currency}/m²
                      <span className="mx-2">·</span>
                      {copy.sample} {zone.sampleCount}
                      <span className="mx-2">·</span>
                      <AnimatedFigure value={zone.grossYieldPct} locale={loc} digits={1} /> %
                    </p>
                    <SourcePill
                      label={shortSource(zone, loc)}
                      detail={`${zoneSourceLabel(zoneProvenanceInput(zone), loc)} ${observationWindowLabel(zoneProvenanceInput(zone), loc)}`}
                    />
                    <span className={`mt-4 block h-1.5 rounded-full ${index === 0 ? 'bg-cobalt' : 'bg-[#E24B7A]'}`} />
                  </motion.article>
                );
              })}
            </section>
          ) : null}

          {matching.length > 0 ? (
            <section className="mt-6 rounded-[28px] border border-[#E7E3DC] bg-white p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5C5852]">{copy.yield}</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {matching.slice(0, 8).map((zone) => (
                  <li key={zone.slug}>
                    <button
                      type="button"
                      onClick={() => setPick(zone.slug)}
                      className="inline-flex min-h-11 items-center rounded-full border border-[#E7E3DC] px-4 text-sm font-semibold"
                    >
                      {zone.name[loc]} · <AnimatedFigure value={zone.grossYieldPct} locale={loc} digits={1} /> %
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section className="mt-6 rounded-[32px] border border-[#E7E3DC] bg-white p-5 shadow-card md:p-8">
            <h2 className="font-display text-2xl font-semibold">{copy.watch}</h2>
            {zones.length === 0 ? <p className="mt-3 text-sm text-[#5C5852]">{copy.emptyZones}</p> : null}
            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <select
                value={pick}
                onChange={(event) => setPick(event.target.value)}
                className="input sm:max-w-md"
              >
                {zones.map((zone) => (
                  <option key={zone.slug} value={zone.slug}>
                    {zone.name[loc]} · {zone.cityLabel[loc]}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={addWatch}
                className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#111111] px-5 text-sm font-semibold text-white"
              >
                {copy.add}
              </button>
            </div>
            {watched.length === 0 ? (
              <p className="mt-4 text-sm text-[#5C5852]">{copy.emptyWatch}</p>
            ) : (
              <ul className="mt-5 grid gap-3">
                {watched.map((zone) => {
                  const ipai = zone.country === 'MA' ? publishedIpaiForCity(zone.city) : null;
                  const area = desk.ticket ? Math.round(ticketAreaSqm(desk.ticket, desk.currency, zone, rates)) : null;
                  return (
                    <li key={zone.slug} className="rounded-[24px] bg-[#FAF9F6] p-4 md:p-5">
                      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                        <div>
                          <p className="text-xs text-[#5C5852]">{zone.cityLabel[loc]}</p>
                          <p className="mt-1 font-semibold">{zone.name[loc]}</p>
                          {area != null ? (
                            <p className="mt-3 font-display text-[clamp(2.1rem,7vw,3.2rem)] font-semibold leading-none tracking-tight">
                              <AnimatedFigure value={area} locale={loc} />
                              <span className="ms-2 align-top text-base text-[#5C5852]">{copy.area}</span>
                            </p>
                          ) : null}
                          <p className="mt-3 text-sm tabular-nums text-[#5C5852]">
                            <AnimatedFigure value={Math.round(zone.medianPricePerSqm)} locale={loc} /> {zone.currency}/m²
                            <span className="mx-2">·</span>
                            {copy.sample} {zone.sampleCount}
                            <span className="mx-2">·</span>
                            <AnimatedFigure value={zone.grossYieldPct} locale={loc} digits={1} /> %
                            {ipai?.yoyPct != null ? (
                              <>
                                <span className="mx-2">·</span>
                                IPAI {ipai.period} {ipai.yoyPct} %
                              </>
                            ) : null}
                          </p>
                          <SourcePill
                            label={shortSource(zone, loc)}
                            detail={`${zoneSourceLabel(zoneProvenanceInput(zone), loc)} ${observationWindowLabel(zoneProvenanceInput(zone), loc)}`}
                          />
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              if (!desk.ticket) return;
                              persist({
                                ...desk,
                                memos: [
                                  {
                                    id: `${zone.slug}-${Date.now()}`,
                                    zoneSlug: zone.slug,
                                    title: `${zone.name[loc]} · ${zone.cityLabel[loc]}`,
                                    ticket: desk.ticket,
                                    currency: desk.currency,
                                    medianPricePerSqm: zone.medianPricePerSqm,
                                    grossYieldPct: zone.grossYieldPct,
                                    savedAt: new Date().toISOString()
                                  },
                                  ...desk.memos
                                ]
                              });
                            }}
                            className="inline-flex min-h-11 items-center rounded-full border border-[#E7E3DC] bg-white px-4 text-sm font-semibold"
                          >
                            {copy.saveMemo}
                          </button>
                          <button
                            type="button"
                            onClick={() => persist({ ...desk, watchlist: desk.watchlist.filter((slug) => slug !== zone.slug) })}
                            className="inline-flex min-h-11 items-center rounded-full border border-[#E7E3DC] bg-white px-4 text-sm font-semibold"
                          >
                            {copy.remove}
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="mt-6 grid gap-6 md:grid-cols-2">
            <div className="rounded-[28px] border border-[#E7E3DC] bg-white p-5">
              <h2 className="font-display text-2xl font-semibold">{copy.memos}</h2>
              {desk.memos.length === 0 ? (
                <p className="mt-3 text-sm text-[#5C5852]">{copy.noMemo}</p>
              ) : (
                <ul className="mt-3 space-y-3 text-sm">
                  {desk.memos.map((memo) => (
                    <li key={memo.id} className="border-b border-[#E7E3DC] pb-3">
                      <p className="font-semibold">{memo.title}</p>
                      <p className="tabular-nums text-[#5C5852]">
                        <AnimatedFigure value={memo.ticket} locale={loc} /> {memo.currency}
                        <span className="mx-2">·</span>
                        <AnimatedFigure value={Math.round(memo.medianPricePerSqm)} locale={loc} />
                        <span className="mx-2">·</span>
                        <AnimatedFigure value={memo.grossYieldPct} locale={loc} digits={1} /> %
                        <span className="mx-2">·</span>
                        {memo.savedAt.slice(0, 10)}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="rounded-[28px] border border-[#E7E3DC] bg-white p-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-2xl font-semibold">{copy.alerts}</h2>
                <button
                  type="button"
                  onClick={() => {
                    const zone = bySlug.get(pick);
                    if (!zone || !desk.targetYieldPct) return;
                    persist({
                      ...desk,
                      alerts: [
                        {
                          id: `yield-${zone.slug}-${Date.now()}`,
                          zoneSlug: zone.slug,
                          kind: 'yield',
                          threshold: desk.targetYieldPct,
                          active: true
                        },
                        ...desk.alerts
                      ]
                    });
                  }}
                  className="inline-flex min-h-11 items-center rounded-full border border-[#E7E3DC] px-4 text-sm font-semibold"
                >
                  {copy.addAlert}
                </button>
              </div>
              {desk.alerts.length === 0 ? (
                <p className="mt-3 text-sm text-[#5C5852]">{copy.noAlert}</p>
              ) : (
                <ul className="mt-3 space-y-3 text-sm">
                  {desk.alerts.map((alert) => {
                    const zone = bySlug.get(alert.zoneSlug);
                    const hit = alertTriggered(alert, zone);
                    return (
                      <li key={alert.id} className="flex min-h-11 items-center justify-between gap-3">
                        <span>
                          {zone ? zone.name[loc] : alert.zoneSlug} · {alert.threshold}
                          {hit ? ` · ${copy.triggered}` : ''}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </section>
        </div>
      </div>

      <div
        className="fixed inset-x-0 bottom-0 z-[54] border-t border-[#E7E3DC] bg-white md:hidden"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <div className="flex items-center gap-2 px-3 py-2">
          <button
            type="button"
            onClick={addWatch}
            className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full bg-[#111111] px-4 text-sm font-semibold text-white"
          >
            {copy.add}
          </button>
        </div>
      </div>
    </WorkspaceAppChrome>
  );
}
