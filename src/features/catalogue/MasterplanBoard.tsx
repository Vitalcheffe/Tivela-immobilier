'use client';

import { useMemo, useState } from 'react';
import { svgPoints } from '@/features/offplan-immersive/polygon';
import { lotStatusFill, lotStatusStroke } from '@/features/offplan-immersive/status';
import type { PlanSheet, PlanZone, ProgrammeLot } from '@/features/offplan-immersive/types';
import type { ProgrammeLocale } from '@/lib/programmes';
import type { PlanHotspot } from './types';
import { catalogueCopy } from './copy';

export function MasterplanBoard({
  locale,
  sheets,
  zones,
  lots,
  hotspots,
  onLot
}: {
  locale: ProgrammeLocale;
  sheets: PlanSheet[];
  zones: PlanZone[];
  lots: ProgrammeLot[];
  hotspots: PlanHotspot[];
  onLot: (lot: ProgrammeLot) => void;
}) {
  const t = catalogueCopy(locale);
  const [sheetId, setSheetId] = useState(sheets.find((item) => item.kind === 'masterplan')?.id ?? sheets[0]?.id ?? '');
  const sheet = sheets.find((item) => item.id === sheetId) ?? sheets[0];
  const lotById = useMemo(() => new Map(lots.map((lot) => [lot.id, lot])), [lots]);
  if (!sheet) return <p className="text-sm text-[#5C5852]">{t.emptyPlans}</p>;
  const sheetZones = zones.filter((zone) => zone.sheet_id === sheet.id);
  const sheetHotspots = hotspots.filter((item) => item.sheet_id === sheet.id);
  const label = locale === 'ar' ? sheet.label_ar : locale === 'en' ? sheet.label_en : sheet.label_fr;

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {sheets.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSheetId(item.id)}
            className={`rounded-full border px-3 py-1.5 text-sm font-semibold ${item.id === sheet.id ? 'border-[#111111] bg-[#111111] text-white' : 'border-[#E7E3DC] bg-white'}`}
          >
            {(locale === 'ar' ? item.label_ar : locale === 'en' ? item.label_en : item.label_fr) || (item.kind === 'floor' ? t.floor : t.masterplan)}
          </button>
        ))}
      </div>
      <div className="relative mt-4 overflow-hidden rounded-[24px] border border-[#E7E3DC] bg-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={sheet.image_url} alt={label || t.masterplan} className="block h-auto w-full" />
        <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
          {sheetHotspots.map((hotspot) => (
            <polygon
              key={hotspot.id}
              points={svgPoints(hotspot.polygon, 1000, 1000)}
              fill="rgba(17,17,17,0.08)"
              stroke="#111111"
              strokeWidth={2}
              className="cursor-pointer"
              onClick={() => {
                if (hotspot.target_sheet_id) setSheetId(hotspot.target_sheet_id);
              }}
            >
              <title>{locale === 'ar' ? hotspot.label_ar : locale === 'en' ? hotspot.label_en : hotspot.label_fr}</title>
            </polygon>
          ))}
          {sheetZones.map((zone) => {
            const lot = lotById.get(zone.lot_id);
            if (!lot || zone.polygon.length < 3) return null;
            return (
              <polygon
                key={zone.id}
                points={svgPoints(zone.polygon, 1000, 1000)}
                fill={lotStatusFill(lot.status)}
                stroke={lotStatusStroke(lot.status)}
                strokeWidth={2}
                className="cursor-pointer"
                onClick={() => onLot(lot)}
              >
                <title>{lot.code}</title>
              </polygon>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
