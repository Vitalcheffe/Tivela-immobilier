'use client';

import { useMemo, useState } from 'react';
import { immersiveCopy } from './copy';
import { lotStatusFill, lotStatusLabel, lotStatusStroke } from './status';
import { svgPoints } from './polygon';
import type { ImmersiveLocale, PlanSheet, PlanZone, ProgrammeLot } from './types';

export function InteractivePlan({
  locale,
  sheets,
  zones,
  lots,
  onLot
}: {
  locale: ImmersiveLocale;
  sheets: PlanSheet[];
  zones: PlanZone[];
  lots: ProgrammeLot[];
  onLot: (lot: ProgrammeLot) => void;
}) {
  const t = immersiveCopy(locale);
  const [sheetId, setSheetId] = useState(sheets[0]?.id ?? '');
  const sheet = sheets.find((item) => item.id === sheetId) ?? sheets[0];
  const lotById = useMemo(() => new Map(lots.map((lot) => [lot.id, lot])), [lots]);
  const sheetZones = zones.filter((zone) => zone.sheet_id === sheet?.id);

  if (!sheet) {
    return <p className="rounded-[24px] border border-[#E7E3DC] bg-white px-5 py-8 text-sm text-[#5C5852]">{t.noPlans}</p>;
  }

  const label = locale === 'ar' ? sheet.label_ar : locale === 'en' ? sheet.label_en : sheet.label_fr;

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {sheets.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSheetId(item.id)}
            className={`rounded-full border px-3 py-1.5 text-sm font-semibold ${
              item.id === sheet.id ? 'border-[#111111] bg-[#111111] text-white' : 'border-[#E7E3DC] bg-white'
            }`}
          >
            {(locale === 'ar' ? item.label_ar : locale === 'en' ? item.label_en : item.label_fr) ||
              (item.kind === 'floor' ? t.floor : t.masterplan)}
          </button>
        ))}
      </div>
      <div className="relative mt-4 overflow-hidden rounded-[24px] border border-[#E7E3DC] bg-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={sheet.image_url} alt={label || t.plans} className="block h-auto w-full" />
        <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
          {sheetZones.map((zone) => {
            const lot = lotById.get(zone.lot_id);
            if (!lot || zone.polygon.length < 3) return null;
            return (
              <polygon
                key={zone.id}
                points={svgPoints(zone.polygon, 1000, 1000)}
                fill={lotStatusFill(lot.status)}
                stroke={lotStatusStroke(lot.status)}
                strokeWidth={4}
                className="cursor-pointer"
                onClick={() => onLot(lot)}
              >
                <title>
                  {lot.code} · {lotStatusLabel(lot.status, locale)}
                </title>
              </polygon>
            );
          })}
        </svg>
      </div>
      <ul className="mt-3 flex flex-wrap gap-3 text-xs text-[#5C5852]">
        {(['disponible', 'optionne', 'reserve', 'vendu'] as const).map((status) => (
          <li key={status} className="flex items-center gap-2">
            <span className="inline-block h-3 w-3 rounded-sm" style={{ background: lotStatusStroke(status) }} />
            {lotStatusLabel(status, locale)}
          </li>
        ))}
      </ul>
      {sheetZones.length === 0 ? <p className="mt-3 text-sm text-[#5C5852]">{t.emptyLot}</p> : null}
    </div>
  );
}
