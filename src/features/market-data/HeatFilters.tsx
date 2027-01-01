'use client';

import { rentStockPathOpen } from '@/lib/rent-path';
import type { HeatIntent, HeatType } from './stats';

type Locale = 'fr' | 'en' | 'ar';

const COPY = {
  fr: { sale: 'Vente', rent: 'Location', neuf: 'Neuf', type: 'Type', all: 'Tous', apartment: 'Appartement', villa: 'Villa', period: 'Période', latest: 'Dernière lecture', insufficient: 'Données insuffisantes pour ce filtre.' },
  en: { sale: 'Sale', rent: 'Rent', neuf: 'New-build', type: 'Type', all: 'All', apartment: 'Apartment', villa: 'Villa', period: 'Period', latest: 'Latest reading', insufficient: 'Not enough data for this filter.' },
  ar: { sale: 'بيع', rent: 'كراء', neuf: 'جديد', type: 'النوع', all: 'الكل', apartment: 'شقة', villa: 'فيلا', period: 'الفترة', latest: 'آخر قراءة', insufficient: 'البيانات غير كافية لهذا المرشح.' }
} as const;

export function HeatFilters({
  locale,
  intent,
  type,
  period,
  periods,
  insufficient,
  onIntent,
  onType,
  onPeriod
}: {
  locale: Locale;
  intent: HeatIntent;
  type: HeatType;
  period: string;
  periods: string[];
  insufficient: boolean;
  onIntent: (value: HeatIntent) => void;
  onType: (value: HeatType) => void;
  onPeriod: (value: string) => void;
}) {
  const copy = COPY[locale];
  return (
    <div className="tivela-atlas-glass rounded-[22px] p-3">
      <div className="flex flex-wrap gap-1">
        {([
          ['sale', copy.sale],
          ...(rentStockPathOpen() ? ([['rent', copy.rent]] as const) : []),
          ['off_plan', copy.neuf]
        ] as const).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => onIntent(id)}
            className={`min-h-9 rounded-full px-3 text-[11px] font-semibold ${intent === id ? 'bg-[#111111] text-white' : 'tivela-atlas-chip'}`}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-1">
        {([
          ['all', copy.all],
          ['apartment', copy.apartment],
          ['villa', copy.villa]
        ] as const).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => onType(id)}
            className={`min-h-9 rounded-full px-3 text-[11px] font-semibold ${type === id ? 'bg-[#111111] text-white' : 'tivela-atlas-chip'}`}
          >
            {label}
          </button>
        ))}
      </div>
      <label className="mt-3 block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C5852]">
        {copy.period}
        <select
          value={period}
          onChange={(event) => onPeriod(event.target.value)}
          className="mt-2 w-full rounded-full border border-[#E7E3DC] bg-white px-3 py-2 text-sm"
        >
          <option value="">{copy.latest}</option>
          {periods.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </label>
      {insufficient ? <p className="mt-2 text-xs text-[#5C5852]">{copy.insufficient}</p> : null}
    </div>
  );
}
