'use client';

import { useEffect, useMemo, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { MixedHeading } from '@/components/ui/MixedHeading';
import { WorkspaceAppChrome } from '@/components/layout/WorkspaceAppChrome';
import { useCurrency } from '@/components/providers/CurrencyProvider';
import { formatNumber } from '@/lib/currency';
import { getIpaiAnchor } from '@/data/ipai-anchors';
import type { DiasporaZoneRow } from '@/lib/diaspora/zones';
import {
  alertTriggered,
  readLocalInvestorDesk,
  ticketAreaSqm,
  watchlistRows,
  writeLocalInvestorDesk,
  zonesMeetingYield,
  type InvestorDesk
} from '@/lib/investor/desk';
import { authedFetch } from '@/lib/workspace-api';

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
    emptyWatch: 'Aucune zone en veille. Ajoutez une zone publiée.',
    emptyZones: 'Aucune zone publiée.',
    median: 'Médiane',
    sample: 'n',
    gross: 'Rendement brut',
    area: 'm² avec ce ticket',
    ipai: 'IPAI',
    yoy: 'Variation zone',
    memos: 'Mémos gardés',
    saveMemo: 'Garder le mémo de la zone',
    noMemo: 'Aucun mémo gardé.',
    alerts: 'Alertes',
    addAlert: 'Alerte rendement',
    noAlert: 'Aucune alerte.',
    triggered: 'seuil atteint',
    buyer: 'Espace acheteur',
    memo: 'Mémo public',
    invest: 'Calculateur',
    indicative: 'indicatif',
    pending: 'Les tables investisseur ne sont pas encore en base. Le bureau reste sur cet appareil.'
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
    emptyWatch: 'No watched zone. Add a published zone.',
    emptyZones: 'No published zone.',
    median: 'Median',
    sample: 'n',
    gross: 'Gross yield',
    area: 'sqm with this ticket',
    ipai: 'IPAI',
    yoy: 'Zone change',
    memos: 'Saved memos',
    saveMemo: 'Save the zone memo',
    noMemo: 'No saved memo.',
    alerts: 'Alerts',
    addAlert: 'Yield alert',
    noAlert: 'No alert.',
    triggered: 'threshold met',
    buyer: 'Buyer workspace',
    memo: 'Public memo',
    invest: 'Calculator',
    indicative: 'indicative',
    pending: 'Investor tables are not in the database yet. The desk stays on this device.'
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
    emptyWatch: 'لا منطقة قيد المراقبة. أضف منطقة منشورة.',
    emptyZones: 'لا منطقة منشورة.',
    median: 'الوسيط',
    sample: 'العينة',
    gross: 'العائد الخام',
    area: 'م² بهذه التذكرة',
    ipai: 'المؤشر',
    yoy: 'تغير المنطقة',
    memos: 'المذكرات المحفوظة',
    saveMemo: 'حفظ مذكرة المنطقة',
    noMemo: 'لا مذكرة محفوظة.',
    alerts: 'التنبيهات',
    addAlert: 'تنبيه العائد',
    noAlert: 'لا تنبيه.',
    triggered: 'بلغ الحد',
    buyer: 'مساحة المشتري',
    memo: 'المذكرة العامة',
    invest: 'الحاسبة',
    indicative: 'استرشادي',
    pending: 'جداول المستثمر غير موجودة بعد في القاعدة. يبقى المكتب على هذا الجهاز.'
  }
} as const;

export function InvestorWorkspace({ locale, zones }: { locale: string; zones: DiasporaZoneRow[] }) {
  const loc: Locale = locale === 'en' || locale === 'ar' ? locale : 'fr';
  const copy = COPY[loc];
  const { rates } = useCurrency();
  const [desk, setDesk] = useState<InvestorDesk>(() => readLocalInvestorDesk());
  const [pick, setPick] = useState(zones[0]?.slug ?? '');
  const [pending, setPending] = useState(false);

  useEffect(() => {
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

  return (
    <WorkspaceAppChrome roleLabel={copy.eyebrow}>
      <div className="bg-[#FAF9F6] text-[#111111]">
        <div className="mx-auto max-w-[1120px] px-4 py-8 md:px-8 md:py-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C5852]">{copy.eyebrow}</p>
          <MixedHeading
            as="h1"
            before={copy.title}
            accent={copy.accent}
            className="mt-3 text-4xl leading-[1.05] md:text-5xl"
            accentClassName="text-[#111111]"
          />
          {pending ? <p className="mt-3 text-sm text-[#5C5852]">{copy.pending}</p> : null}

          <div className="mt-6 flex flex-wrap gap-2">
            <Link href="/workspace/acheteur" className="inline-flex min-h-11 items-center rounded-full border border-[#E7E3DC] bg-white px-4 text-sm font-semibold">
              {copy.buyer}
            </Link>
            <Link href="/memo" className="inline-flex min-h-11 items-center rounded-full border border-[#E7E3DC] bg-white px-4 text-sm font-semibold">
              {copy.memo}
            </Link>
            <Link href="/investir" className="inline-flex min-h-11 items-center rounded-full border border-[#E7E3DC] bg-white px-4 text-sm font-semibold">
              {copy.invest}
            </Link>
          </div>

          <section className="mt-8 grid gap-4 md:grid-cols-3">
            <label className="rounded-[24px] border border-[#E7E3DC] bg-white p-4 text-sm">
              {copy.ticket}
              <input
                type="number"
                min={0}
                value={desk.ticket ?? ''}
                onChange={(event) => persist({ ...desk, ticket: Number(event.target.value) || null })}
                className="mt-2 min-h-11 w-full rounded-full border border-[#E7E3DC] px-4"
              />
            </label>
            <label className="rounded-[24px] border border-[#E7E3DC] bg-white p-4 text-sm">
              {desk.currency}
              <select
                value={desk.currency}
                onChange={(event) => persist({ ...desk, currency: event.target.value as InvestorDesk['currency'] })}
                className="mt-2 min-h-11 w-full rounded-full border border-[#E7E3DC] px-4"
              >
                {['MAD', 'AED', 'EUR', 'USD'].map((code) => (
                  <option key={code} value={code}>
                    {code}
                  </option>
                ))}
              </select>
            </label>
            <label className="rounded-[24px] border border-[#E7E3DC] bg-white p-4 text-sm">
              {copy.yield}
              <input
                type="number"
                min={0}
                step={0.1}
                value={desk.targetYieldPct ?? ''}
                onChange={(event) => persist({ ...desk, targetYieldPct: Number(event.target.value) || null })}
                className="mt-2 min-h-11 w-full rounded-full border border-[#E7E3DC] px-4"
              />
            </label>
          </section>

          <section className="mt-8 rounded-[28px] border border-[#E7E3DC] bg-white p-5">
            <h2 className="text-xl font-semibold">{copy.watch}</h2>
            {zones.length === 0 ? <p className="mt-3 text-sm text-[#5C5852]">{copy.emptyZones}</p> : null}
            <div className="mt-4 flex flex-wrap gap-2">
              <select
                value={pick}
                onChange={(event) => setPick(event.target.value)}
                className="min-h-11 rounded-full border border-[#E7E3DC] px-4 text-sm"
              >
                {zones.map((zone) => (
                  <option key={zone.slug} value={zone.slug}>
                    {zone.name[loc]} · {zone.cityLabel[loc]}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => {
                  if (!pick || desk.watchlist.includes(pick)) return;
                  persist({ ...desk, watchlist: [...desk.watchlist, pick] });
                }}
                className="inline-flex min-h-11 items-center rounded-full bg-[#111111] px-4 text-sm font-semibold text-white"
              >
                {copy.add}
              </button>
            </div>
            {watched.length === 0 ? (
              <p className="mt-4 text-sm text-[#5C5852]">{copy.emptyWatch}</p>
            ) : (
              <ul className="mt-4 divide-y divide-[#E7E3DC] border-y border-[#E7E3DC]">
                {watched.map((zone) => {
                  const ipai = zone.country === 'MA' ? getIpaiAnchor(zone.city) : null;
                  const area = desk.ticket ? Math.round(ticketAreaSqm(desk.ticket, desk.currency, zone, rates)) : null;
                  return (
                    <li key={zone.slug} className="flex flex-col gap-2 py-4 md:flex-row md:items-center md:justify-between">
                      <div>
                        <p className="font-semibold">
                          {zone.name[loc]} · {zone.cityLabel[loc]}
                        </p>
                        <p className="mt-1 text-sm text-[#5C5852]">
                          {copy.median} {formatNumber(zone.medianPricePerSqm, loc)} {zone.currency}/m² · {copy.sample} {zone.sampleCount} ·{' '}
                          {copy.gross} {zone.grossYieldPct}% · {copy.yoy} {zone.yoyDeltaPct}% · {copy.indicative}
                          {area != null ? ` · ${area} ${copy.area}` : ''}
                          {ipai ? ` · ${copy.ipai} ${ipai.period} ${ipai.yoyPct ?? '—'}%` : ''}
                        </p>
                      </div>
                      <div className="flex gap-2">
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
                          className="inline-flex min-h-11 items-center rounded-full border border-[#E7E3DC] px-4 text-sm font-semibold"
                        >
                          {copy.saveMemo}
                        </button>
                        <button
                          type="button"
                          onClick={() => persist({ ...desk, watchlist: desk.watchlist.filter((slug) => slug !== zone.slug) })}
                          className="inline-flex min-h-11 items-center rounded-full border border-[#E7E3DC] px-4 text-sm font-semibold"
                        >
                          {copy.remove}
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
            {matching.length > 0 ? (
              <p className="mt-4 text-sm text-[#5C5852]">
                {copy.yield}: {matching.slice(0, 6).map((zone) => zone.name[loc]).join(' · ')}
              </p>
            ) : null}
          </section>

          <section className="mt-8 grid gap-6 md:grid-cols-2">
            <div className="rounded-[28px] border border-[#E7E3DC] bg-white p-5">
              <h2 className="text-xl font-semibold">{copy.memos}</h2>
              {desk.memos.length === 0 ? (
                <p className="mt-3 text-sm text-[#5C5852]">{copy.noMemo}</p>
              ) : (
                <ul className="mt-3 space-y-3 text-sm">
                  {desk.memos.map((memo) => (
                    <li key={memo.id} className="border-b border-[#E7E3DC] pb-3">
                      <p className="font-semibold">{memo.title}</p>
                      <p className="text-[#5C5852]">
                        {formatNumber(memo.ticket, loc)} {memo.currency} · {formatNumber(memo.medianPricePerSqm, loc)} · {memo.grossYieldPct}% ·{' '}
                        {memo.savedAt.slice(0, 10)}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="rounded-[28px] border border-[#E7E3DC] bg-white p-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-xl font-semibold">{copy.alerts}</h2>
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
                      <li key={alert.id}>
                        {zone ? zone.name[loc] : alert.zoneSlug} · {alert.kind} {alert.threshold}
                        {hit ? ` · ${copy.triggered}` : ''}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </section>
        </div>
      </div>
    </WorkspaceAppChrome>
  );
}
