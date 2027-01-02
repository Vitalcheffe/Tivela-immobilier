'use client';

import { Link } from '@/i18n/navigation';
import { ArrowUpRight } from 'lucide-react';
import { Price } from '@/components/ui/Price';
import { formatNumber } from '@/lib/currency';
import { assistantUICopy, type AssistantUICopy } from './copy';
import type { AssistantLocale } from '../language';

/* ------------------------------------------------------------------ */
/* Cartes de l'assistant — rendu des résultats d'outils.               */
/* Chaque carte reçoit la sortie brute de l'outil (part.output) et la  */
/* locale ; aucune donnée n'est inventée ici : ce qui est vide         */
/* s'affiche vide, avec l'action utile.                                */
/* ------------------------------------------------------------------ */

export interface ListingRow {
  slug: string;
  title: string;
  city: string;
  category: string;
  price: number;
  currency: 'MAD' | 'AED' | 'EUR' | 'USD';
  surfaceMin: number | null;
  surfaceMax: number | null;
  bedrooms: number | null;
  yieldPct: number | null;
  delivery: string | null;
}

export interface ProgrammeRow {
  slug: string;
  title: string;
  city: string;
  country: string;
  priceFromMad: number | null;
  priceFromAed: number | null;
  delivery: string | null;
  unitsAvailable: number | null;
}

export interface MarketZoneRow {
  zone: string;
  city: string;
  country: string;
  currency: string;
  medianPricePerSqm: number | null;
  rangePerSqm: [number, number] | null;
  grossYieldPct: number | null;
  yoyDeltaPct: number | null;
  sampleCount: number;
  confidence: string;
  source?: string | null;
  observation?: string | null;
}

export interface GuideLinkShape {
  destination: string;
  path: string;
  query: Record<string, string>;
}

const CARD = 'rounded-2xl border border-[#E7E1D8] bg-white p-3.5';
const EYEBROW = 'text-[10px] uppercase tracking-[0.16em] text-[#5C5852]';
const METRIC = 'rounded-xl bg-[#FAF9F6] px-2.5 py-2';

function surfaceText(min: number | null, max: number | null): string | null {
  if (min && max && min !== max) return `${min}–${max} m²`;
  const one = min ?? max;
  return one ? `${one} m²` : null;
}

export function ListingsCard({ output, locale }: { output: { count: number; listings: ListingRow[]; empty: boolean }; locale: AssistantLocale }) {
  const copy: AssistantUICopy = assistantUICopy(locale);
  return (
    <div className={CARD}>
      <p className={EYEBROW}>{copy.resultsCount(output.count)} · {copy.listings.title}</p>
      {output.empty ? (
        <div className="mt-2">
          <p className="text-sm leading-relaxed">{copy.listings.empty}</p>
          <p className="mt-1 text-xs text-[#6B6B6B]">{copy.listings.emptyHint}</p>
        </div>
      ) : (
        <ul className="mt-2.5 grid gap-2">
          {output.listings.map((row) => (
            <li key={row.slug} className="rounded-xl border border-[#EDEAE3] bg-[#FAF9F6] p-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{row.title}</p>
                  <p className="mt-0.5 text-xs text-[#6B6B6B]">{row.city}</p>
                </div>
                <p className="shrink-0 text-sm font-bold" dir="ltr">
                  <Price amount={row.price} from={row.currency} compact />
                </p>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#6B6B6B]">
                {surfaceText(row.surfaceMin, row.surfaceMax) ? <span>{surfaceText(row.surfaceMin, row.surfaceMax)}</span> : null}
                {row.bedrooms ? <span>{row.bedrooms} {copy.listings.bedrooms.toLowerCase()}</span> : null}
                {row.yieldPct ? <span>{copy.listings.yieldLabel} {row.yieldPct}%</span> : null}
                {row.delivery ? <span>{copy.listings.delivery} {row.delivery}</span> : null}
              </div>
              <Link href={`/collection/${row.slug}`} className="mt-2 inline-flex min-h-8 items-center gap-1 text-xs font-semibold underline underline-offset-4">
                {copy.seeListing} <ArrowUpRight size={11} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function ProgrammesCard({ output, locale }: { output: { count: number; programmes: ProgrammeRow[]; empty: boolean }; locale: AssistantLocale }) {
  const copy = assistantUICopy(locale);
  return (
    <div className={CARD}>
      <p className={EYEBROW}>{copy.resultsCount(output.count)} · {copy.seeProgramme}</p>
      {output.empty ? (
        <div className="mt-2">
          <p className="text-sm leading-relaxed">{copy.listings.empty}</p>
          <p className="mt-1 text-xs text-[#6B6B6B]">{copy.listings.emptyHint}</p>
        </div>
      ) : (
        <ul className="mt-2.5 grid gap-2">
          {output.programmes.map((row) => (
            <li key={row.slug} className="rounded-xl border border-[#EDEAE3] bg-[#FAF9F6] p-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{row.title}</p>
                  <p className="mt-0.5 text-xs text-[#6B6B6B]">{row.city} · {row.country}</p>
                </div>
                {row.priceFromMad || row.priceFromAed ? (
                  <p className="shrink-0 text-sm font-bold" dir="ltr">
                    <span className="block text-[10px] font-medium text-[#6B6B6B]">{copy.listings.from}</span>
                    {row.priceFromMad ? <Price amount={row.priceFromMad} from="MAD" compact /> : <Price amount={row.priceFromAed ?? 0} from="AED" compact />}
                  </p>
                ) : null}
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#6B6B6B]">
                {row.delivery ? <span>{copy.listings.delivery} {row.delivery}</span> : null}
                {row.unitsAvailable != null ? <span>{row.unitsAvailable} {copy.listings.unitsLeft.toLowerCase()}</span> : null}
              </div>
              <Link href={`/programmes/${row.slug}`} className="mt-2 inline-flex min-h-8 items-center gap-1 text-xs font-semibold underline underline-offset-4">
                {copy.seeProgramme} <ArrowUpRight size={11} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function MarketPricesCard({ output, locale }: { output: { zones: MarketZoneRow[]; empty: boolean; disclaimer: string }; locale: AssistantLocale }) {
  const copy = assistantUICopy(locale);
  if (output.empty) {
    return (
      <div className={CARD}>
        <p className={EYEBROW}>{copy.market.title}</p>
        <p className="mt-2 text-sm leading-relaxed">{copy.market.empty}</p>
      </div>
    );
  }
  return (
    <div className={CARD}>
      <p className={EYEBROW}>{copy.market.title}</p>
      <ul className="mt-2.5 grid gap-2">
        {output.zones.map((zone) => (
          <li key={`${zone.city}-${zone.zone}`} className="rounded-xl border border-[#EDEAE3] bg-[#FAF9F6] p-3">
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-sm font-semibold">{zone.zone}</p>
              {zone.yoyDeltaPct != null ? (
                <span className={`text-[11px] font-semibold tabular-nums ${zone.yoyDeltaPct >= 0 ? 'text-[#2A7A4F]' : 'text-[#9C3D2E]'}`} dir="ltr">
                  {zone.yoyDeltaPct >= 0 ? '+' : ''}{zone.yoyDeltaPct.toFixed(1)}%
                </span>
              ) : null}
            </div>
            <p className="mt-0.5 text-[11px] text-[#6B6B6B]">{zone.city}</p>
            <dl className="mt-2 grid grid-cols-3 gap-1.5">
              <div className={METRIC}>
                <dt className="text-[9px] uppercase tracking-wide text-[#6B6B6B]">{copy.market.median}</dt>
                <dd className="mt-0.5 text-[12px] font-bold tabular-nums" dir="ltr">
                  {zone.medianPricePerSqm ? (
                    <>
                      <Price amount={zone.medianPricePerSqm} from={zone.currency as 'MAD'} compact /> /m²
                    </>
                  ) : (
                    '—'
                  )}
                </dd>
              </div>
              <div className={METRIC}>
                <dt className="text-[9px] uppercase tracking-wide text-[#6B6B6B]">{copy.market.grossYield}</dt>
                <dd className="mt-0.5 text-[12px] font-bold tabular-nums" dir="ltr">{zone.grossYieldPct ? `${zone.grossYieldPct.toFixed(1)}%` : '—'}</dd>
              </div>
              <div className={METRIC}>
                <dt className="text-[9px] uppercase tracking-wide text-[#6B6B6B]">{copy.market.samples(zone.sampleCount)}</dt>
                <dd className="mt-0.5 text-[11px] font-semibold">
                  {zone.confidence === 'high' ? copy.market.confidence.high : zone.confidence === 'low' ? copy.market.confidence.low : copy.market.confidence.medium}
                </dd>
              </div>
            </dl>
            {zone.source ? <p className="mt-2 text-[10px] leading-relaxed text-[#8A857D]">{zone.source}</p> : null}
            {zone.observation ? <p className="mt-0.5 text-[10px] text-[#8A857D]">{zone.observation}</p> : null}
          </li>
        ))}
      </ul>
      <p className="mt-2 text-[10px] leading-relaxed text-[#8A857D]">{output.disclaimer}</p>
    </div>
  );
}

export function GuideCard({ output, locale }: { output: { ok: boolean; link?: GuideLinkShape }; locale: AssistantLocale }) {
  const copy = assistantUICopy(locale);
  if (!output.ok || !output.link) return null;
  const search = new URLSearchParams(output.link.query).toString();
  const href = search ? `${output.link.path}?${search}` : output.link.path;
  return (
    <div className={CARD}>
      <p className={EYEBROW}>{copy.guide.title}</p>
      <p className="mt-1.5 text-xs text-[#6B6B6B]">{copy.guide.hint}</p>
      <Link href={href} className="mt-2.5 inline-flex min-h-11 items-center gap-1.5 rounded-full bg-[#111111] px-5 text-sm font-semibold text-white">
        {copy.guide.go} <ArrowUpRight size={13} />
      </Link>
    </div>
  );
}

export interface CompareRow {
  slug: string;
  title: string;
  city: string;
  category: string;
  price: number;
  currency: string;
  surfaceMin: number | null;
  surfaceMax: number | null;
  bedrooms: number | null;
  yieldPct: number | null;
  pricePerSqm: number | null;
  delivery: string | null;
}

export function CompareCard({ output, locale }: { output: { ok: boolean; listings?: CompareRow[] }; locale: AssistantLocale }) {
  const copy = assistantUICopy(locale);
  if (!output.ok || !output.listings || output.listings.length < 2) return null;
  const rows = output.listings;
  const fmt = (v: number | null | undefined, suffix = '') => (v == null ? '—' : `${v.toLocaleString('fr-FR')}${suffix}`);
  return (
    <div className={`${CARD} overflow-x-auto`}>
      <p className={EYEBROW}>{copy.compare.title}</p>
      <table className="mt-2.5 w-full min-w-[420px] border-collapse text-xs">
        <thead>
          <tr>
            <th className="w-24" />
            {rows.map((row) => (
              <th key={row.slug} className="p-1.5 text-start font-semibold">{row.title}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {([
            [copy.compare.price, (r: CompareRow) => <Price key="p" amount={r.price} from={r.currency as 'MAD'} compact />],
            [copy.compare.pricePerSqm, (r: CompareRow) => fmt(r.pricePerSqm)],
            [copy.compare.surface, (r: CompareRow) => surfaceText(r.surfaceMin, r.surfaceMax) ?? '—'],
            [copy.compare.bedrooms, (r: CompareRow) => fmt(r.bedrooms)],
            [copy.compare.yieldLabel, (r: CompareRow) => (r.yieldPct ? `${r.yieldPct}%` : '—')],
            [copy.compare.city, (r: CompareRow) => r.city]
          ] as [string, (r: CompareRow) => React.ReactNode][]).map(([label, render]) => (
            <tr key={label} className="border-t border-[#EDEAE3]">
              <td className="p-1.5 text-[#6B6B6B]">{label}</td>
              {rows.map((row) => (
                <td key={row.slug} className="p-1.5 font-semibold tabular-nums">{render(row)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export interface EstimateShape {
  low?: number;
  mid?: number;
  high?: number;
  pricePerSqm?: number;
  zoneMedianPerSqm?: number;
  deltaVsZonePct?: number;
  confidence?: string;
  currency?: string;
}

export function EstimateCard({ output, locale }: { output: { ok: boolean; estimate?: EstimateShape }; locale: AssistantLocale }) {
  const copy = assistantUICopy(locale);
  if (!output.ok || !output.estimate) return null;
  const e = output.estimate;
  return (
    <div className={CARD}>
      <p className={EYEBROW}>{copy.market.title}</p>
      <div className="mt-2.5 grid grid-cols-3 gap-1.5">
        {([['B', e.low], ['M', e.mid], ['H', e.high]] as [string, number | undefined][]).map(([label, value]) => (
          <div key={label} className={METRIC}>
            <p className="text-[9px] uppercase tracking-wide text-[#6B6B6B]">{label}</p>
            <p className="mt-0.5 text-[13px] font-bold tabular-nums" dir="ltr">
              {value ? <Price amount={value} from={(e.currency as 'MAD') ?? 'MAD'} compact /> : '—'}
            </p>
          </div>
        ))}
      </div>
      {e.pricePerSqm && e.zoneMedianPerSqm ? (
        <p className="mt-2 text-[11px] text-[#6B6B6B]" dir={locale === 'ar' ? 'rtl' : 'ltr'}>
          {copy.market.pricePerSqm(formatNumber(Math.round(e.pricePerSqm), locale), formatNumber(Math.round(e.zoneMedianPerSqm), locale))}
          {e.deltaVsZonePct != null ? ` (${e.deltaVsZonePct >= 0 ? '+' : ''}${e.deltaVsZonePct.toFixed(0)}%)` : ''}
        </p>
      ) : null}
      <p className="mt-1.5 text-[10px] text-[#8A857D]">{copy.market.disclaimer}</p>
    </div>
  );
}
