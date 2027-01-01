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
  onLot,
  onFilter
}: {
  locale: ProgrammeLocale;
  sheets: PlanSheet[];
  zones: PlanZone[];
  lots: ProgrammeLot[];
  hotspots: PlanHotspot[];
  onLot: (lot: ProgrammeLot) => void;
  onFilter?: (filter: { floor?: string | null; building?: string | null }) => void;
}) {
  const t = catalogueCopy(locale);
  const master = sheets.filter((item) => item.kind === 'masterplan');
  const [sheetId, setSheetId] = useState(master[0]?.id ?? sheets[0]?.id ?? '');
  const [active, setActive] = useState<string | null>(null);
  const sheet = sheets.find((item) => item.id === sheetId) ?? sheets[0];
  const lotById = useMemo(() => new Map(lots.map((lot) => [lot.id, lot])), [lots]);
  if (!sheet?.image_url) return null;
  const sheetZones = zones.filter((zone) => zone.sheet_id === sheet.id);
  const sheetHotspots = hotspots.filter((item) => item.sheet_id === sheet.id);
  const label = locale === 'ar' ? sheet.label_ar : locale === 'en' ? sheet.label_en : sheet.label_fr;

  function availableFor(hotspot: PlanHotspot): number {
    const floor = hotspot.target_floor_label;
    const building = hotspot.label_fr;
    return lots.filter((lot) => {
      if (lot.status !== 'disponible') return false;
      if (floor && lot.floor_label !== floor) return false;
      if (lot.building_label && building && lot.building_label !== building && lot.building_label !== hotspot.label_en) return false;
      return true;
    }).length;
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {sheets.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSheetId(item.id)}
            className={`min-h-11 rounded-full border px-3 py-1.5 text-sm font-semibold transition ${item.id === sheet.id ? 'border-[#111111] bg-[#111111] text-white' : 'border-[#E7E3DC] bg-white'}`}
          >
            {(locale === 'ar' ? item.label_ar : locale === 'en' ? item.label_en : item.label_fr) || (item.kind === 'floor' ? t.floor : t.masterplan)}
          </button>
        ))}
      </div>
      <div className="relative mt-4 overflow-hidden rounded-[24px] border border-[#E7E3DC] bg-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={sheet.image_url} alt={label || t.masterplan} className="block h-auto w-full" />
        <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
          {sheetHotspots.map((hotspot) => {
            const count = availableFor(hotspot);
            const lit = active === hotspot.id;
            return (
              <polygon
                key={hotspot.id}
                points={svgPoints(hotspot.polygon, 1000, 1000)}
                fill={lit ? 'rgba(17,17,17,0.28)' : 'rgba(17,17,17,0.10)'}
                stroke="#111111"
                strokeWidth={lit ? 4 : 2}
                className="cursor-pointer transition"
                onMouseEnter={() => setActive(hotspot.id)}
                onMouseLeave={() => setActive(null)}
                onClick={() => {
                  setActive(hotspot.id);
                  if (hotspot.target_sheet_id) setSheetId(hotspot.target_sheet_id);
                  onFilter?.({ floor: hotspot.target_floor_label, building: locale === 'ar' ? hotspot.label_ar : locale === 'en' ? hotspot.label_en : hotspot.label_fr });
                }}
              >
                <title>
                  {(locale === 'ar' ? hotspot.label_ar : locale === 'en' ? hotspot.label_en : hotspot.label_fr) + ` · ${count}`}
                </title>
              </polygon>
            );
          })}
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
      {sheetHotspots.length > 0 ? (
        <ul className="mt-3 flex flex-wrap gap-2 text-xs">
          {sheetHotspots.map((hotspot) => (
            <li key={hotspot.id} className={`rounded-full border px-3 py-1 ${active === hotspot.id ? 'border-[#111111] bg-[#111111] text-white' : 'border-[#E7E3DC] bg-white'}`}>
              {locale === 'ar' ? hotspot.label_ar : locale === 'en' ? hotspot.label_en : hotspot.label_fr} · {availableFor(hotspot)} {t.available}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
