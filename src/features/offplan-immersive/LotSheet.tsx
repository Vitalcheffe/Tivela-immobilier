'use client';

import { formatNumber } from '@/lib/currency';
import { immersiveCopy } from './copy';
import { lotStatusLabel } from './status';
import type { ImmersiveLocale, ProgrammeLot } from './types';

export function LotSheet({
  locale,
  lot,
  onClose,
  onReserve
}: {
  locale: ImmersiveLocale;
  lot: ProgrammeLot;
  onClose: () => void;
  onReserve: () => void;
}) {
  const t = immersiveCopy(locale);
  return (
    <div className="fixed inset-0 z-[70] grid place-items-end bg-[#111111]/40 p-3 md:place-items-center">
      <div className="w-full max-w-lg rounded-[28px] border border-[#E7E3DC] bg-[#FAF9F6] p-5 shadow-card">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">{t.lot}</p>
            <h3 className="mt-1 font-display text-3xl tracking-tight">{lot.code}</h3>
            <p className="mt-1 text-sm text-[#5C5852]">{lotStatusLabel(lot.status, locale)}</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-full border border-[#E7E3DC] px-3 py-1.5 text-sm">
            {t.close}
          </button>
        </div>
        <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
          <div>
            <dt className="text-[#5C5852]">{t.surface}</dt>
            <dd className="font-semibold tabular-nums">{lot.surface != null ? `${lot.surface} m²` : '—'}</dd>
          </div>
          <div>
            <dt className="text-[#5C5852]">{t.price}</dt>
            <dd className="font-semibold tabular-nums">
              {lot.price != null ? `${formatNumber(lot.price, locale)} ${lot.currency ?? ''}` : '—'}
            </dd>
          </div>
          <div>
            <dt className="text-[#5C5852]">{t.orientation}</dt>
            <dd className="font-semibold">{lot.orientation || '—'}</dd>
          </div>
          <div>
            <dt className="text-[#5C5852]">{t.floorLabel}</dt>
            <dd className="font-semibold">{lot.floor_label || '—'}</dd>
          </div>
        </dl>
        {lot.plan_image_url ? (
          <figure className="mt-4 overflow-hidden rounded-[20px] border border-[#E7E3DC] bg-white p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={lot.plan_image_url} alt={t.plan} className="w-full" />
            <figcaption className="mt-2 text-xs text-[#5C5852]">{t.plan}</figcaption>
          </figure>
        ) : null}
        <p className="mt-4 text-xs text-[#5C5852]">{t.indicative}</p>
        {lot.status === 'disponible' ? (
          <button type="button" onClick={onReserve} className="mt-4 w-full rounded-full bg-[#111111] px-4 py-3 text-sm font-semibold text-white">
            {t.reserve}
          </button>
        ) : null}
      </div>
    </div>
  );
}
