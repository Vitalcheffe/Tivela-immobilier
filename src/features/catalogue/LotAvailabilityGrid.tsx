'use client';

import { useMemo, useState } from 'react';
import { Check, Plus } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { formatNumber } from '@/lib/currency';
import { lotStatusFill, lotStatusLabel } from '@/features/offplan-immersive/status';
import type { ProgrammeLot } from '@/features/offplan-immersive/types';
import type { ProgrammeLocale } from '@/lib/programmes';
import { buildLotGrid, lotPricePerSqm } from './lot-grid';
import { catalogueCopy } from './copy';

export function LotAvailabilityGrid({
  locale,
  slug,
  lots,
  floorFilter,
  onLot
}: {
  locale: ProgrammeLocale;
  slug: string;
  lots: ProgrammeLot[];
  floorFilter?: string | null;
  onLot: (lot: ProgrammeLot) => void;
}) {
  const t = catalogueCopy(locale);
  const [beds, setBeds] = useState<number | 'all'>('all');
  const [view, setView] = useState('');
  const [orientation, setOrientation] = useState('');
  const [budget, setBudget] = useState(0);
  const [compare, setCompare] = useState<string[]>([]);

  const filtered = useMemo(
    () =>
      lots.filter((lot) => {
        if (floorFilter && lot.floor_label !== floorFilter) return false;
        if (beds !== 'all' && lot.bedrooms !== beds) return false;
        if (view && lot.view_label !== view) return false;
        if (orientation && lot.orientation !== orientation) return false;
        if (budget && lot.price != null && lot.price > budget) return false;
        return true;
      }),
    [lots, floorFilter, beds, view, orientation, budget]
  );

  const grid = buildLotGrid(filtered);
  if (!lots.length) return null;

  const psms = filtered.map(lotPricePerSqm).filter((value): value is number => value != null);
  const min = psms.length ? Math.min(...psms) : 0;
  const max = psms.length ? Math.max(...psms) : 1;
  const bedOptions = Array.from(new Set(lots.map((lot) => lot.bedrooms).filter((value): value is number => value != null)));
  const views = Array.from(new Set(lots.map((lot) => lot.view_label).filter((value): value is string => Boolean(value))));
  const orientations = Array.from(new Set(lots.map((lot) => lot.orientation).filter((value): value is string => Boolean(value))));
  const compared = lots.filter((lot) => compare.includes(lot.id));

  function toggleCompare(lot: ProgrammeLot) {
    setCompare((prev) => (prev.includes(lot.id) ? prev.filter((id) => id !== lot.id) : prev.length >= 3 ? prev : [...prev, lot.id]));
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2">
        <button type="button" onClick={() => setBeds('all')} className={`min-h-11 rounded-full px-3 text-sm ${beds === 'all' ? 'bg-[#111111] text-white' : 'border border-[#E7E3DC]'}`}>
          {t.beds}
        </button>
        {bedOptions.map((value) => (
          <button key={value} type="button" onClick={() => setBeds(value)} className={`min-h-11 rounded-full px-3 text-sm ${beds === value ? 'bg-[#111111] text-white' : 'border border-[#E7E3DC]'}`}>
            {value}
          </button>
        ))}
        {views.map((value) => (
          <button key={value} type="button" onClick={() => setView(view === value ? '' : value)} className={`min-h-11 rounded-full px-3 text-sm ${view === value ? 'bg-[#111111] text-white' : 'border border-[#E7E3DC]'}`}>
            {value}
          </button>
        ))}
        {orientations.map((value) => (
          <button key={value} type="button" onClick={() => setOrientation(orientation === value ? '' : value)} className={`min-h-11 rounded-full px-3 text-sm ${orientation === value ? 'bg-[#111111] text-white' : 'border border-[#E7E3DC]'}`}>
            {value}
          </button>
        ))}
        <input type="number" min={0} value={budget || ''} onChange={(event) => setBudget(Number(event.target.value) || 0)} placeholder={t.budget} className="min-h-11 rounded-full border border-[#E7E3DC] px-3 text-sm" />
      </div>

      <div className="overflow-x-auto">
        <div className="inline-grid min-w-full gap-1" style={{ gridTemplateColumns: `3.5rem repeat(${Math.max(grid.stacks.length, 1)}, minmax(4.8rem, 1fr))` }}>
          <div />
          {grid.stacks.map((stack) => (
            <div key={stack} className="px-1 text-center text-[11px] font-semibold text-[#5C5852]">
              {stack}
            </div>
          ))}
          {grid.floors.map((floor) => (
            <div key={floor} className="contents">
              <div className="flex items-center text-sm font-semibold tabular-nums">{floor}</div>
              {grid.stacks.map((stack) => {
                const lot = grid.cells.find((item) => item.floor === floor && item.stack === stack)?.lot;
                if (!lot) return <div key={stack} className="h-16 rounded-md bg-[#F3F0EA]" />;
                const psm = lotPricePerSqm(lot);
                const heat = psm != null && max > min ? (psm - min) / (max - min) : 0.35;
                return (
                  <div key={stack} className="relative">
                    <button
                      type="button"
                      onClick={() => onLot(lot)}
                      className="flex h-16 w-full flex-col items-center justify-center rounded-md border border-[#E7E3DC] px-1 text-xs"
                      style={{ background: lotStatusFill(lot.status), boxShadow: `inset 0 -${Math.round(heat * 10)}px 0 rgba(17,17,17,${0.08 + heat * 0.18})` }}
                      title={`${lot.code} · ${lotStatusLabel(lot.status, locale)}`}
                    >
                      <span className="font-semibold">{lot.code}</span>
                      <span className="tabular-nums text-[10px]">{psm != null ? `${formatNumber(psm, locale)} /m²` : '—'}</span>
                    </button>
                    <button type="button" onClick={() => toggleCompare(lot)} className="absolute end-1 top-1 text-[10px] font-semibold">
                      {compare.includes(lot.id) ? <Check size={14} aria-hidden /> : <Plus size={14} aria-hidden />}
                    </button>
                    <Link href={`/programmes/${slug}/lots/${encodeURIComponent(lot.code)}`} className="sr-only">
                      {t.openLot} {lot.code}
                    </Link>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {compared.length > 0 ? (
        <div className="mt-5 overflow-x-auto rounded-[20px] border border-[#E7E3DC]">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-[#E7E3DC] text-start text-xs text-[#5C5852]">
                <th className="px-3 py-2">{t.lot}</th>
                {compared.map((lot) => (
                  <th key={lot.id} className="px-3 py-2">
                    <Link href={`/programmes/${slug}/lots/${encodeURIComponent(lot.code)}`}>{lot.code}</Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                [t.from, (lot: ProgrammeLot) => (lot.price != null ? formatNumber(lot.price, locale) : '—')],
                [t.size, (lot: ProgrammeLot) => (lot.surface != null ? `${lot.surface} m²` : '—')],
                [t.view, (lot: ProgrammeLot) => lot.view_label || '—'],
                [t.orientation, (lot: ProgrammeLot) => lot.orientation || '—']
              ].map(([label, read]) => (
                <tr key={String(label)} className="border-b border-[#E7E3DC] last:border-0">
                  <td className="px-3 py-2 text-[#5C5852]">{label as string}</td>
                  {compared.map((lot) => (
                    <td key={lot.id} className="px-3 py-2 tabular-nums">
                      {(read as (lot: ProgrammeLot) => string)(lot)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}
