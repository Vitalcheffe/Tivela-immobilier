'use client';

import type { CurrencyCode } from '@/lib/types';
import type { CollectionFilters as Filters, HubId, TypeChip } from './catalog';
import type { CollectionCopy } from './copy';

const HUBS: HubId[] = ['all', 'ma', 'ae'];
const TYPES: TypeChip[] = ['villa', 'penthouse', 'apartment', 'terrain'];
const BEDS = [0, 1, 2, 3, 4, 5];
const CURRENCIES: CurrencyCode[] = ['MAD', 'AED', 'EUR'];

export function CollectionFilters({
  copy,
  filters,
  currency,
  onChange,
  onCurrency,
  onReset
}: {
  copy: CollectionCopy;
  filters: Filters;
  currency: CurrencyCode;
  onChange: (patch: Partial<Filters>) => void;
  onCurrency: (code: CurrencyCode) => void;
  onReset: () => void;
}) {
  const hubLabel: Record<HubId, string> = { all: copy.hubAll, ma: copy.hubMa, ae: copy.hubAe };
  const typeLabel: Record<TypeChip, string> = {
    villa: copy.typeVilla,
    penthouse: copy.typePenthouse,
    apartment: copy.typeApartment,
    terrain: copy.typeTerrain
  };

  function chip(active: boolean) {
    return `inline-flex min-h-11 items-center rounded-full border px-3 py-1.5 text-[12px] font-semibold tracking-tight transition ${
      active ? 'border-[#111111] bg-[#111111] text-white' : 'border-[#E7E3DC] bg-white text-[#111111] hover:border-[#111111]'
    }`;
  }

  function toggleType(type: TypeChip) {
    const types = filters.types.includes(type) ? filters.types.filter((item) => item !== type) : [...filters.types, type];
    onChange({ types });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {HUBS.map((hub) => (
          <button key={hub} type="button" onClick={() => onChange({ hub, city: '', hood: '' })} className={chip(filters.hub === hub)}>
            {hubLabel[hub]}
          </button>
        ))}
        <span className="mx-1 hidden h-5 w-px bg-[#E7E3DC] sm:block" />
        {TYPES.map((type) => (
          <button key={type} type="button" onClick={() => toggleType(type)} className={chip(filters.types.includes(type))}>
            {typeLabel[type]}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C5852]">{copy.beds}</span>
        {BEDS.map((beds) => (
          <button key={beds} type="button" onClick={() => onChange({ beds })} className={chip(filters.beds === beds)}>
            {beds === 0 ? copy.bedsAny : `${beds}+`}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-end gap-3 pb-16 pe-16 md:pb-0 md:pe-0">
        <label className="min-w-[120px] flex-1">
          <span className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C5852]">
            {copy.price} · {copy.priceMin} {currency}
          </span>
          <input
            type="number"
            min={0}
            value={filters.minPrice || ''}
            onChange={(event) => onChange({ minPrice: Number(event.target.value) || 0 })}
            className="min-h-11 w-full rounded-full border border-[#E7E3DC] bg-white px-4 py-2.5 text-base text-[#111111] outline-none focus:border-[#111111]"
            inputMode="numeric"
          />
        </label>
        <label className="min-w-[120px] flex-1">
          <span className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C5852]">
            {copy.price} · {copy.priceMax} {currency}
          </span>
          <input
            type="number"
            min={0}
            value={filters.maxPrice || ''}
            onChange={(event) => onChange({ maxPrice: Number(event.target.value) || 0 })}
            className="min-h-11 w-full rounded-full border border-[#E7E3DC] bg-white px-4 py-2.5 text-base text-[#111111] outline-none focus:border-[#111111]"
            inputMode="numeric"
          />
        </label>
        <button type="button" onClick={() => onChange({ goldenVisa: !filters.goldenVisa })} className={`${chip(filters.goldenVisa)} max-w-full`}>
          {copy.goldenVisa}
        </button>
        <button type="button" onClick={() => onChange({ verified: !filters.verified })} className={chip(filters.verified)}>
          {copy.verified}
        </button>
        <div className="flex rounded-full border border-[#E7E3DC] bg-white p-1">
          {CURRENCIES.map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => onCurrency(code)}
              className={`rounded-full px-3 py-1.5 text-[12px] font-semibold ${currency === code ? 'bg-[#111111] text-white' : 'text-[#111111]'}`}
            >
              {code}
            </button>
          ))}
        </div>
        <button type="button" onClick={onReset} className="text-[12px] font-semibold text-[#5C5852] underline-offset-4 hover:underline">
          {copy.reset}
        </button>
      </div>
    </div>
  );
}
