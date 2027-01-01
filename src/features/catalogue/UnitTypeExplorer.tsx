'use client';

import { useMemo, useState } from 'react';
import { formatNumber } from '@/lib/currency';
import type { ProgrammeFloorPlan, ProgrammeUnitType } from '@/lib/types';
import type { ProgrammeLot } from '@/features/offplan-immersive/types';
import type { ProgrammeLocale } from '@/lib/programmes';
import { catalogueCopy } from './copy';

export function UnitTypeExplorer({
  locale,
  unitTypes,
  floorPlans,
  lots
}: {
  locale: ProgrammeLocale;
  unitTypes: ProgrammeUnitType[];
  floorPlans: ProgrammeFloorPlan[];
  lots: ProgrammeLot[];
}) {
  const t = catalogueCopy(locale);
  const beds = Array.from(new Set([...unitTypes.map((item) => item.bedrooms), ...lots.map((item) => item.bedrooms)].filter((value): value is number => value != null))).sort();
  const orientations = Array.from(new Set(lots.map((item) => item.orientation).filter((value): value is string => Boolean(value))));
  const views = Array.from(new Set(lots.map((item) => item.view_label).filter((value): value is string => Boolean(value))));
  const [bed, setBed] = useState<number | 'all'>('all');
  const [orientation, setOrientation] = useState('');
  const [view, setView] = useState('');
  const [maxSurface, setMaxSurface] = useState(0);

  const filteredLots = useMemo(
    () =>
      lots.filter((lot) => {
        if (bed !== 'all' && lot.bedrooms !== bed) return false;
        if (orientation && lot.orientation !== orientation) return false;
        if (view && lot.view_label !== view) return false;
        if (maxSurface && lot.surface != null && lot.surface > maxSurface) return false;
        return true;
      }),
    [lots, bed, orientation, view, maxSurface]
  );

  const activeType =
    unitTypes.find((item) => (bed === 'all' ? true : item.bedrooms === bed)) ?? unitTypes[0] ?? null;
  const plan =
    floorPlans.find((item) => item.unit_type_id && item.unit_type_id === activeType?.id) ??
    floorPlans[0] ??
    (filteredLots[0]?.plan_image_url
      ? { id: 'lot-plan', src: filteredLots[0].plan_image_url, label_fr: filteredLots[0].code, label_en: filteredLots[0].code, label_ar: filteredLots[0].code }
      : null);

  if (!unitTypes.length && !lots.length && !floorPlans.length) return null;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setBed('all')} className={`rounded-full px-3 py-1.5 text-sm font-semibold ${bed === 'all' ? 'bg-[#111111] text-white' : 'border border-[#E7E3DC] bg-white'}`}>
            {t.beds}
          </button>
          {beds.map((value) => (
            <button key={value} type="button" onClick={() => setBed(value)} className={`rounded-full px-3 py-1.5 text-sm font-semibold ${bed === value ? 'bg-[#111111] text-white' : 'border border-[#E7E3DC] bg-white'}`}>
              {value}
            </button>
          ))}
        </div>
        {orientations.length > 0 ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {orientations.map((value) => (
              <button key={value} type="button" onClick={() => setOrientation(orientation === value ? '' : value)} className={`rounded-full px-3 py-1.5 text-sm ${orientation === value ? 'bg-[#111111] text-white' : 'border border-[#E7E3DC] bg-white'}`}>
                {value}
              </button>
            ))}
          </div>
        ) : null}
        {views.length > 0 ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {views.map((value) => (
              <button key={value} type="button" onClick={() => setView(view === value ? '' : value)} className={`rounded-full px-3 py-1.5 text-sm ${view === value ? 'bg-[#111111] text-white' : 'border border-[#E7E3DC] bg-white'}`}>
                {value}
              </button>
            ))}
          </div>
        ) : null}
        <label className="mt-4 block text-sm">
          <span className="text-[#5C5852]">{t.size}</span>
          <input type="range" min={0} max={400} value={maxSurface} onChange={(event) => setMaxSurface(Number(event.target.value))} className="mt-2 w-full" />
        </label>
        <ul className="mt-4 space-y-2">
          {(unitTypes.length ? unitTypes : []).map((unit) => (
            <li key={unit.id} className="rounded-2xl border border-[#E7E3DC] bg-white px-4 py-3 text-sm">
              <p className="font-semibold">{locale === 'ar' ? unit.name_ar : locale === 'en' ? unit.name_en : unit.name_fr}</p>
              <p className="tabular-nums text-[#5C5852]">
                {unit.surface_min}–{unit.surface_max} m² · {formatNumber(unit.price_from, locale)} {unit.currency}
              </p>
            </li>
          ))}
        </ul>
        {filteredLots.length > 0 ? (
          <p className="mt-3 text-xs text-[#5C5852]">
            {filteredLots.length} {t.lot}
          </p>
        ) : null}
      </div>
      <div className="overflow-hidden rounded-[24px] border border-[#E7E3DC] bg-white p-4">
        {plan ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={plan.src} alt={locale === 'ar' ? plan.label_ar : locale === 'en' ? plan.label_en : plan.label_fr} className="w-full" />
        ) : (
          <p className="text-sm text-[#5C5852]">{t.emptyPlans}</p>
        )}
      </div>
    </div>
  );
}
