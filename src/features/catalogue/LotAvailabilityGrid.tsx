'use client';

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
  onLot
}: {
  locale: ProgrammeLocale;
  slug: string;
  lots: ProgrammeLot[];
  onLot: (lot: ProgrammeLot) => void;
}) {
  const t = catalogueCopy(locale);
  const grid = buildLotGrid(lots);
  if (!lots.length) {
    return <p className="text-sm text-[#5C5852]">{t.emptyLots}</p>;
  }
  const prices = lots.map((lot) => lot.price).filter((value): value is number => value != null);
  const min = prices.length ? Math.min(...prices) : 0;
  const max = prices.length ? Math.max(...prices) : 1;

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full border-separate border-spacing-1 text-center text-xs">
        <thead>
          <tr>
            <th className="px-2 py-1 text-start font-semibold text-[#5C5852]">{t.floor}</th>
            {grid.stacks.map((stack) => (
              <th key={stack} className="px-2 py-1 font-semibold text-[#5C5852]">
                {stack}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {grid.floors.map((floor) => (
            <tr key={floor}>
              <th className="px-2 py-1 text-start font-semibold tabular-nums">{floor}</th>
              {grid.stacks.map((stack) => {
                const cell = grid.cells.find((item) => item.floor === floor && item.stack === stack);
                const lot = cell?.lot;
                if (!lot) {
                  return (
                    <td key={stack} className="h-14 rounded-xl bg-[#F3F0EA]" />
                  );
                }
                const heat = lot.price != null && max > min ? (lot.price - min) / (max - min) : 0.4;
                return (
                  <td key={stack}>
                    <button
                      type="button"
                      onClick={() => onLot(lot)}
                      className="flex h-14 w-full min-w-[4.5rem] flex-col items-center justify-center rounded-xl border border-[#E7E3DC] px-1"
                      style={{ background: lotStatusFill(lot.status), opacity: 0.72 + heat * 0.28 }}
                      title={`${lot.code} · ${lotStatusLabel(lot.status, locale)}`}
                    >
                      <span className="font-semibold">{lot.code}</span>
                      <span className="tabular-nums text-[10px]">{lot.price != null ? formatNumber(lot.price, locale) : '—'}</span>
                    </button>
                    <Link href={`/programmes/${slug}/lots/${encodeURIComponent(lot.code)}`} className="sr-only">
                      {t.openLot} {lot.code}
                    </Link>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3 text-xs text-[#5C5852]">
        {lots.filter((lot) => lot.status === 'disponible').length} {t.available}
        {lotPricePerSqm(lots[0]) != null ? '' : ''}
      </p>
    </div>
  );
}
