'use client';

import { useEffect, useMemo, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { useCurrency } from '@/components/providers/CurrencyProvider';
import { COPY, liquidityLabel } from './copy';
import { DubaiPlate, MoroccoPlate } from './ArchitecturalPlates';
import {
  ZONES,
  filterZones,
  formatInt,
  formatUnitPrice,
  heatColor,
  priceExtent,
  sortZones,
  tLocal,
  type AssetKind,
  type CarteLocale,
  type MapZone,
  type MarketFilter,
  type PriceUnit,
  type SortKey
} from './zones';

interface ExplorerProps {
  locale: CarteLocale;
  unit: PriceUnit;
  onUnitChange: (unit: PriceUnit) => void;
  onCompare: (slot: 'a' | 'b', zoneId: string) => void;
}

const MARKETS: MarketFilter[] = ['all', 'MA', 'AE'];
const ASSETS: Array<AssetKind | 'all'> = ['all', 'villa', 'appartement', 'terrain'];
const SORTS: SortKey[] = ['price', 'yield', 'yoy'];
const UNITS: PriceUnit[] = ['MAD', 'AED', 'EUR'];

function RangeBar({ zone, min, max }: { zone: MapZone; min: number; max: number }) {
  const span = Math.max(max - min, 1);
  const left = Math.max(0, Math.min(100, ((zone.p25MadSqm - min) / span) * 100));
  const right = Math.max(0, Math.min(100, ((zone.p75MadSqm - min) / span) * 100));
  const width = Math.max(2, right - left);
  const mid = Math.max(0, Math.min(100, ((zone.medianMadSqm - min) / span) * 100));
  return (
    <div className="relative mt-2 h-2 overflow-hidden rounded-full bg-white/10">
      <div className="absolute inset-y-0 rounded-full bg-[#C9B48A]/70" style={{ left: `${left}%`, width: `${Math.min(width, 100 - left)}%` }} />
      <div className="absolute top-1/2 h-3 w-0.5 -translate-y-1/2 bg-white" style={{ left: `${mid}%` }} />
    </div>
  );
}

export function MoroccoDubaiPriceExplorer({ locale, unit, onUnitChange, onCompare }: ExplorerProps) {
  const copy = COPY[locale];
  const { rates } = useCurrency();
  const [market, setMarket] = useState<MarketFilter>('all');
  const [asset, setAsset] = useState<AssetKind | 'all'>('all');
  const [sort, setSort] = useState<SortKey>('price');
  const [selectedId, setSelectedId] = useState<string | null>('bouskoura');
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const visible = useMemo(() => sortZones(filterZones(ZONES, market, asset), sort), [market, asset, sort]);
  const morocco = visible.filter((z) => z.market === 'MA');
  const dubai = visible.filter((z) => z.market === 'AE');
  const extent = priceExtent(visible.length ? visible : ZONES);
  const selected = (selectedId && visible.find((z) => z.id === selectedId)) || visible[0] || null;
  const inspect = (hoveredId && visible.find((z) => z.id === hoveredId)) || selected;

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setSelectedId(null);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (selectedId && !visible.some((z) => z.id === selectedId)) {
      setSelectedId(visible[0]?.id ?? null);
    }
  }, [visible, selectedId]);

  const showMorocco = market !== 'AE';
  const showDubai = market !== 'MA';

  return (
    <section id="explorateur" className="border-b border-line">
      <div className="mx-auto max-w-site px-4 py-12 md:px-6 md:py-16">
        <p className="eyebrow">{copy.explorerEyebrow}</p>
        <div className="mt-3 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="font-display text-3xl font-semibold md:text-4xl">{copy.explorerTitle}</h2>
            <p className="mt-2 max-w-2xl text-sm text-muted">{copy.explorerLead}</p>
          </div>
          <p className="text-xs uppercase tracking-[0.16em] text-muted">
            {visible.length} {copy.zonesCount}
          </p>
        </div>

        <div className="mt-8 flex flex-col gap-3 overflow-hidden rounded-card border border-line bg-surface p-3 md:flex-row md:flex-wrap md:items-center">
          <FilterGroup label={copy.market}>
            {MARKETS.map((id) => (
              <Chip key={id} active={market === id} onClick={() => setMarket(id)}>
                {id === 'all' ? copy.allMarkets : id === 'MA' ? copy.morocco : copy.dubai}
              </Chip>
            ))}
          </FilterGroup>
          <FilterGroup label={copy.asset}>
            {ASSETS.map((id) => (
              <Chip key={id} active={asset === id} onClick={() => setAsset(id)}>
                {id === 'all' ? copy.allAssets : id === 'villa' ? copy.villa : id === 'appartement' ? copy.apartment : copy.land}
              </Chip>
            ))}
          </FilterGroup>
          <FilterGroup label={copy.sort}>
            {SORTS.map((id) => (
              <Chip key={id} active={sort === id} onClick={() => setSort(id)}>
                {id === 'price' ? copy.sortPrice : id === 'yield' ? copy.sortYield : copy.sortYoy}
              </Chip>
            ))}
          </FilterGroup>
          <FilterGroup label={copy.unit}>
            {UNITS.map((id) => (
              <Chip key={id} active={unit === id} onClick={() => onUnitChange(id)}>
                {id}/m²
              </Chip>
            ))}
          </FilterGroup>
        </div>

        <div className="mt-6 grid items-start gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(280px,0.8fr)]">
          <div className={`grid items-start gap-4 ${showMorocco && showDubai ? 'md:grid-cols-2' : 'grid-cols-1'}`}>
            {showMorocco ? (
              <PlateFrame title={copy.moroccoPlate} heatLow={copy.heatLow} heatHigh={copy.heatHigh}>
                <MoroccoPlate
                  zones={morocco}
                  locale={locale}
                  copy={copy}
                  selectedId={selected?.id ?? null}
                  hoveredId={hoveredId}
                  min={extent.min}
                  max={extent.max}
                  onHover={setHoveredId}
                  onSelect={setSelectedId}
                />
              </PlateFrame>
            ) : null}
            {showDubai ? (
              <PlateFrame title={copy.dubaiPlate} heatLow={copy.heatLow} heatHigh={copy.heatHigh}>
                <DubaiPlate
                  zones={dubai}
                  locale={locale}
                  copy={copy}
                  selectedId={selected?.id ?? null}
                  hoveredId={hoveredId}
                  min={extent.min}
                  max={extent.max}
                  onHover={setHoveredId}
                  onSelect={setSelectedId}
                />
              </PlateFrame>
            ) : null}
          </div>

          <aside className="overflow-hidden rounded-card border border-line bg-ink text-white lg:sticky lg:top-24 lg:self-start">
            {inspect ? (
              <Inspector
                zone={inspect}
                locale={locale}
                unit={unit}
                rates={rates}
                copy={copy}
                extent={extent}
                onCompare={onCompare}
                onClose={() => setSelectedId(null)}
              />
            ) : (
              <p className="p-6 text-sm text-white/70">{copy.inspectHint}</p>
            )}
          </aside>
        </div>

        <ol className="mt-8 divide-y divide-line rounded-card border border-line">
          {visible.map((zone, index) => (
            <li key={zone.id}>
              <button
                type="button"
                onClick={() => setSelectedId(zone.id)}
                className={`flex w-full items-center gap-4 px-4 py-3 text-start transition-colors hover:bg-surface ${selected?.id === zone.id ? 'bg-surface' : 'bg-white'}`}
              >
                <span className="w-6 text-xs tabular-nums text-muted">{String(index + 1).padStart(2, '0')}</span>
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: heatColor(zone.medianMadSqm, extent.min, extent.max) }} />
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{tLocal(zone.name, locale)}</span>
                  <span className="block text-xs text-muted">{tLocal(zone.cityName, locale)}</span>
                </span>
                <span className="hidden text-sm tabular-nums sm:block" dir="ltr">{formatUnitPrice(zone.medianMadSqm, unit, locale, rates)}</span>
                <span className="text-sm font-semibold tabular-nums text-yield" dir="ltr">{formatInt(zone.netYield, locale, 1)}%</span>
                <span className={`text-xs tabular-nums ${zone.yoy >= 0 ? 'text-yield' : 'text-muted'}`} dir="ltr">
                  {zone.yoy > 0 ? '+' : ''}
                  {formatInt(zone.yoy, locale, 1)}%
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function FilterGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex max-w-full flex-wrap items-center gap-2">
      <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">{label}</span>
      {children}
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${active ? 'bg-ink text-white' : 'bg-white text-ink border border-line hover:border-ink'}`}
    >
      {children}
    </button>
  );
}

function PlateFrame({
  title,
  heatLow,
  heatHigh,
  children
}: {
  title: string;
  heatLow: string;
  heatHigh: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col overflow-hidden rounded-card border border-line bg-[#0B1014]">
      <div className="flex items-center justify-between gap-3 px-4 py-3 text-[11px] uppercase tracking-[0.16em] text-[#C9B48A]">
        <span className="truncate">{title}</span>
        <span className="flex shrink-0 items-center gap-2 text-white/50">
          {heatLow}
          <span className="h-1.5 w-12 rounded-full bg-gradient-to-r from-[#E8D6A8] to-[#524E4E] sm:w-16" />
          {heatHigh}
        </span>
      </div>
      <div className="aspect-square">{children}</div>
    </div>
  );
}

function Inspector({
  zone,
  locale,
  unit,
  rates,
  copy,
  extent,
  onCompare,
  onClose
}: {
  zone: MapZone;
  locale: CarteLocale;
  unit: PriceUnit;
  rates: ReturnType<typeof useCurrency>['rates'];
  copy: (typeof COPY)[CarteLocale];
  extent: { min: number; max: number };
  onCompare: (slot: 'a' | 'b', zoneId: string) => void;
  onClose: () => void;
}) {
  return (
    <div className="p-5 md:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.16em] text-[#C9B48A]">{tLocal(zone.cityName, locale)}</p>
          <h3 className="mt-1 font-display text-2xl font-semibold">{tLocal(zone.name, locale)}</h3>
        </div>
        <button type="button" onClick={onClose} className="text-xs text-white/60 hover:text-white">
          {copy.close}
        </button>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-white/70">{tLocal(zone.blurb, locale)}</p>
      <p className="mt-6 text-[11px] uppercase tracking-[0.16em] text-white/50">{copy.median}</p>
      <p className="mt-1 text-3xl font-semibold tabular-nums" dir="ltr">{formatUnitPrice(zone.medianMadSqm, unit, locale, rates)}</p>
      <p className="mt-4 text-[11px] uppercase tracking-[0.16em] text-white/50">{copy.range}</p>
      <p className="mt-1 text-sm tabular-nums text-white/80" dir="ltr">
        {formatUnitPrice(zone.p25MadSqm, unit, locale, rates)} — {formatUnitPrice(zone.p75MadSqm, unit, locale, rates)}
      </p>
      <RangeBar zone={zone} min={extent.min} max={extent.max} />
      <dl className="mt-6 grid grid-cols-2 gap-4 text-sm">
        <div>
          <dt className="text-[11px] uppercase tracking-[0.14em] text-white/50">{copy.yoy}</dt>
          <dd className="mt-1 font-semibold tabular-nums text-[#C9B48A]" dir="ltr">
            {zone.yoy > 0 ? '+' : ''}
            {formatInt(zone.yoy, locale, 1)}%
          </dd>
        </div>
        <div>
          <dt className="text-[11px] uppercase tracking-[0.14em] text-white/50">{copy.liquidity}</dt>
          <dd className="mt-1 font-semibold">{liquidityLabel(copy, zone.liquidity)}</dd>
        </div>
        <div>
          <dt className="text-[11px] uppercase tracking-[0.14em] text-white/50">{copy.gross}</dt>
          <dd className="mt-1 font-semibold tabular-nums" dir="ltr">{formatInt(zone.grossYield, locale, 1)}%</dd>
        </div>
        <div>
          <dt className="text-[11px] uppercase tracking-[0.14em] text-white/50">{copy.net}</dt>
          <dd className="mt-1 font-semibold tabular-nums text-yield" dir="ltr">{formatInt(zone.netYield, locale, 1)}%</dd>
        </div>
      </dl>
      <div className="mt-6 flex flex-col gap-2">
        <Link href="/sell" className="btn-primary w-full bg-white text-ink hover:bg-[#F7F1E4]">
          {copy.estimate}
        </Link>
        <Link href={`/collection?city=${zone.city}`} className="btn-secondary w-full border-white/20 bg-transparent text-white hover:border-white">
          {copy.browse}
        </Link>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={() => onCompare('a', zone.id)} className="rounded-lg border border-white/20 px-3 py-2 text-xs font-semibold hover:border-white">
            {copy.compareA}
          </button>
          <button type="button" onClick={() => onCompare('b', zone.id)} className="rounded-lg border border-white/20 px-3 py-2 text-xs font-semibold hover:border-white">
            {copy.compareB}
          </button>
        </div>
      </div>
    </div>
  );
}
