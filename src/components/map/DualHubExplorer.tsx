'use client';

import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Link } from '@/i18n/navigation';
import { useCurrency } from '@/components/providers/CurrencyProvider';
import { EDITORIAL_EASE } from '@/components/motion/ease';
import { COPY, feeCopy, liquidityLabel } from './copy';
import { GeographicMap } from './GeographicMapLoader';
import {
  MOROCCO_CITIES,
  UAE_EMIRATE_FILTERS,
  ZONES,
  filterZones,
  formatInt,
  formatUnitPrice,
  heatColor,
  priceExtent,
  sortZones,
  tLocal,
  zonePlace,
  type AssetKind,
  type CarteLocale,
  type HubId,
  type MapZone,
  type PriceUnit,
  type SortKey
} from './zones';

interface ExplorerProps {
  locale: CarteLocale;
  hub: HubId;
  unit: PriceUnit;
  selectedId: string | null;
  onUnitChange: (unit: PriceUnit) => void;
  onSelect: (id: string) => void;
  onCompare: (slot: 'a' | 'b', zoneId: string) => void;
}

const ASSETS: Array<AssetKind | 'all'> = ['all', 'villa', 'appartement', 'terrain'];
const SORTS: SortKey[] = ['price', 'yield', 'yoy'];
const UNITS: PriceUnit[] = ['MAD', 'AED', 'EUR'];

function RangeBar({ zone, min, max }: { zone: MapZone; min: number; max: number }) {
  const span = Math.max(max - min, 1);
  const left = Math.max(0, Math.min(100, ((zone.p10MadSqm - min) / span) * 100));
  const right = Math.max(0, Math.min(100, ((zone.p90MadSqm - min) / span) * 100));
  const width = Math.max(2, right - left);
  const mid = Math.max(0, Math.min(100, ((zone.medianMadSqm - min) / span) * 100));
  return (
    <div className="relative mt-2 h-2 overflow-hidden rounded-full bg-canvas">
      <div className="absolute inset-y-0 rounded-full bg-cobalt/70" style={{ left: `${left}%`, width: `${Math.min(width, 100 - left)}%` }} />
      <div className="absolute top-1/2 h-3 w-0.5 -translate-y-1/2 bg-ink" style={{ left: `${mid}%` }} />
    </div>
  );
}

export function DualHubExplorer({ locale, hub, unit, selectedId, onUnitChange, onSelect, onCompare }: ExplorerProps) {
  const copy = COPY[locale];
  const { rates } = useCurrency();
  const [asset, setAsset] = useState<AssetKind | 'all'>('all');
  const [sort, setSort] = useState<SortKey>('price');
  const [place, setPlace] = useState('all');
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const market = hub === 'AE' ? 'AE' : hub === 'MA' ? 'MA' : 'all';
  const visible = useMemo(() => sortZones(filterZones(ZONES, market, asset, place), sort), [market, asset, place, sort]);
  const morocco = visible.filter((z) => z.market === 'MA');
  const uae = visible.filter((z) => z.market === 'AE');
  const extent = priceExtent(visible.length ? visible : ZONES);
  const selected = (selectedId && visible.find((z) => z.id === selectedId)) || visible[0] || null;
  const inspect = (hoveredId && visible.find((z) => z.id === hoveredId)) || selected;

  useEffect(() => {
    setPlace('all');
  }, [hub]);

  useEffect(() => {
    if (selectedId && visible.some((z) => z.id === selectedId)) return;
    const fallback =
      visible.find((z) => z.id === 'bouskoura' || z.id === 'dubai-hills') ?? visible[0];
    if (fallback) onSelect(fallback.id);
  }, [visible, selectedId, onSelect]);

  const showMorocco = hub !== 'AE';
  const showUae = hub !== 'MA';

  return (
    <section id="explorateur" className="scroll-mt-32 px-4 pb-8 md:px-6">
      <div className="mx-auto max-w-[1180px]">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">{copy.explorerEyebrow}</p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight md:text-4xl">
              {copy.explorerTitle}{' '}
              <em className="font-editorial text-[#111111]">
                {hub === 'AE' ? copy.hubUae : hub === 'compare' ? copy.hubCompare : copy.hubMorocco}
              </em>
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-muted">{copy.explorerLead}</p>
          </div>
          <p className="text-xs uppercase tracking-[0.16em] text-muted">
            {visible.length} {copy.zonesCount}
          </p>
        </div>

        <div className="mt-6 flex flex-col gap-3 rounded-[28px] border border-[#E7E3DC] bg-white p-3 md:flex-row md:flex-wrap md:items-center">
          {hub !== 'compare' ? (
            <FilterGroup label={hub === 'AE' ? copy.emirateFilter : copy.cityFilter}>
              {(hub === 'AE' ? UAE_EMIRATE_FILTERS : MOROCCO_CITIES).map((item) => (
                <Chip key={item.id} active={place === item.id} onClick={() => setPlace(item.id)}>
                  {tLocal(item.label, locale)}
                </Chip>
              ))}
            </FilterGroup>
          ) : null}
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

        <div className="mt-6 grid items-start gap-4 lg:grid-cols-[minmax(0,1.45fr)_minmax(280px,0.78fr)]">
          <AnimatePresence mode="wait">
            <motion.div
              key={hub}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.4, ease: EDITORIAL_EASE }}
              className={`grid items-start gap-4 ${showMorocco && showUae ? 'md:grid-cols-2' : 'grid-cols-1'}`}
            >
              {showMorocco ? (
                <MapFrame title={copy.moroccoPlate} heatLow={copy.heatLow} heatHigh={copy.heatHigh}>
                  <GeographicMap
                    market="MA"
                    zones={morocco}
                    locale={locale}
                    unit={unit}
                    copy={copy}
                    selectedId={selected?.market === 'MA' ? selected.id : null}
                    hoveredId={hoveredId}
                    place={place}
                    onHover={setHoveredId}
                    onSelect={onSelect}
                    onPlaceRequest={setPlace}
                  />
                </MapFrame>
              ) : null}
              {showUae ? (
                <MapFrame title={copy.uaePlate} heatLow={copy.heatLow} heatHigh={copy.heatHigh}>
                  <GeographicMap
                    market="AE"
                    zones={uae}
                    locale={locale}
                    unit={unit}
                    copy={copy}
                    selectedId={selected?.market === 'AE' ? selected.id : null}
                    hoveredId={hoveredId}
                    place={place}
                    onHover={setHoveredId}
                    onSelect={onSelect}
                    onPlaceRequest={setPlace}
                  />
                </MapFrame>
              ) : null}
            </motion.div>
          </AnimatePresence>

          <aside className="overflow-hidden rounded-[28px] border border-[#E7E3DC] bg-white lg:sticky lg:top-28 lg:self-start">
            <AnimatePresence mode="wait">
              {inspect ? (
                <motion.div
                  key={inspect.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
                >
                  <Inspector
                    zone={inspect}
                    locale={locale}
                    unit={unit}
                    rates={rates}
                    copy={copy}
                    extent={extent}
                    onCompare={onCompare}
                    onClose={() => onSelect(visible[0]?.id ?? inspect.id)}
                  />
                </motion.div>
              ) : (
                <p className="p-6 text-sm text-muted">{copy.inspectHint}</p>
              )}
            </AnimatePresence>
          </aside>
        </div>

        {hub === 'compare' ? null : (
        <div className="mt-8">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">{copy.cardsTitle}</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {visible.map((zone, index) => {
              const active = selected?.id === zone.id;
              return (
                <motion.button
                  key={zone.id}
                  type="button"
                  layout
                  onClick={() => {
                    onSelect(zone.id);
                    if (window.matchMedia('(max-width: 1023px)').matches) {
                      document.getElementById('explorateur')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }
                  }}
                  onMouseEnter={() => setHoveredId(zone.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  className={`rounded-[24px] p-4 text-start transition ${
                    active ? 'bg-ink text-white shadow-lift' : 'bg-white text-ink shadow-card hover:shadow-lift'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className={`text-[11px] tabular-nums ${active ? 'text-white/50' : 'text-muted'}`}>{String(index + 1).padStart(2, '0')}</span>
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: heatColor(zone.medianMadSqm, extent.min, extent.max) }} />
                  </div>
                  <p className="mt-3 font-semibold">{tLocal(zone.name, locale)}</p>
                  <p className={`mt-1 text-xs ${active ? 'text-white/60' : 'text-muted'}`}>{zonePlace(zone, locale)}</p>
                  <div className="mt-4 flex items-end justify-between gap-3">
                    <span className="text-sm tabular-nums" dir="ltr">
                      {formatUnitPrice(zone.medianMadSqm, unit, locale, rates)}
                    </span>
                    <span className={`text-sm font-semibold tabular-nums ${active ? 'text-mint' : 'text-yield'}`} dir="ltr">
                      {formatInt(zone.netYield, locale, 1)}%
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
        )}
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
      className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
        active ? 'bg-ink text-white' : 'border border-line bg-canvas text-ink hover:border-ink'
      }`}
    >
      {children}
    </button>
  );
}

function MapFrame({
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
    <div className="flex flex-col overflow-hidden rounded-[28px] border border-[#E7E3DC] bg-[#FAF9F6]">
      <div className="flex items-center justify-between gap-3 px-4 py-3 text-[11px] uppercase tracking-[0.16em] text-[#111111]">
        <span className="min-w-0 text-[10px] leading-4 sm:truncate sm:text-[11px]">{title}</span>
        <span className="flex shrink-0 items-center gap-2 text-[#5C5852]">
          {heatLow}
          <span className="h-1.5 w-12 rounded-full bg-gradient-to-r from-[#E7E3DC] to-[#111111] sm:w-16" />
          {heatHigh}
        </span>
      </div>
      <div className="h-[460px] md:h-[600px]">{children}</div>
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
          <p className="text-[11px] uppercase tracking-[0.16em] text-[#5C5852]">{zonePlace(zone, locale)}</p>
          <h3 className="mt-1 font-display text-2xl font-semibold">{tLocal(zone.name, locale)}</h3>
        </div>
        <button type="button" onClick={onClose} className="text-xs text-muted hover:text-ink">
          {copy.close}
        </button>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-muted">{tLocal(zone.blurb, locale)}</p>
      <p className="mt-6 text-[11px] uppercase tracking-[0.16em] text-muted">{copy.median}</p>
      <p className="mt-1 text-3xl font-semibold tabular-nums" dir="ltr">
        {formatUnitPrice(zone.medianMadSqm, unit, locale, rates)}
      </p>
      <p className="mt-4 text-[11px] uppercase tracking-[0.16em] text-muted">{copy.range}</p>
      <p className="mt-1 text-sm tabular-nums text-ink/80" dir="ltr">
        {formatUnitPrice(zone.p10MadSqm, unit, locale, rates)} — {formatUnitPrice(zone.p90MadSqm, unit, locale, rates)}
      </p>
      <RangeBar zone={zone} min={extent.min} max={extent.max} />
      <dl className="mt-6 grid grid-cols-2 gap-4 text-sm">
        <div>
          <dt className="text-[11px] uppercase tracking-[0.14em] text-muted">{copy.yoy}</dt>
          <dd className="mt-1 font-semibold tabular-nums text-cobalt" dir="ltr">
            {zone.yoy > 0 ? '+' : ''}
            {formatInt(zone.yoy, locale, 1)}%
          </dd>
        </div>
        <div>
          <dt className="text-[11px] uppercase tracking-[0.14em] text-muted">{copy.liquidity}</dt>
          <dd className="mt-1 font-semibold">{liquidityLabel(copy, zone.liquidity)}</dd>
        </div>
        <div>
          <dt className="text-[11px] uppercase tracking-[0.14em] text-muted">{copy.gross}</dt>
          <dd className="mt-1 font-semibold tabular-nums" dir="ltr">
            {formatInt(zone.grossYield, locale, 1)}%
          </dd>
        </div>
        <div>
          <dt className="text-[11px] uppercase tracking-[0.14em] text-muted">{copy.net}</dt>
          <dd className="mt-1 font-semibold tabular-nums text-yield" dir="ltr">
            {formatInt(zone.netYield, locale, 1)}%
          </dd>
        </div>
      </dl>
      <p className="mt-4 text-xs leading-relaxed text-muted">{feeCopy(copy, zone)}</p>
      {zone.market === 'AE' ? <p className="mt-2 text-xs leading-relaxed text-muted">{copy.rentalTaxAe}</p> : null}
      <div className="mt-6 flex flex-col gap-2">
        <Link href={`/collection?city=${zone.market === 'MA' ? zone.city : zone.emirate ?? 'dubai'}`} className="btn-primary w-full">
          {copy.browse}
        </Link>
        <Link href="/simulateur" className="btn-secondary w-full">
          {copy.simulate}
        </Link>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={() => onCompare('a', zone.id)} className="rounded-full border border-line px-3 py-2 text-xs font-semibold hover:border-ink">
            {copy.compareA}
          </button>
          <button type="button" onClick={() => onCompare('b', zone.id)} className="rounded-full border border-line px-3 py-2 text-xs font-semibold hover:border-ink">
            {copy.compareB}
          </button>
        </div>
      </div>
    </div>
  );
}
