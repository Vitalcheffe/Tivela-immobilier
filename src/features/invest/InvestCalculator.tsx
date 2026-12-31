'use client';

import { useMemo, useState } from 'react';
import { INVEST_COPY, type InvestLocale } from './copy';
import { computeInvestment, DEFAULT_INVEST, type InvestInput } from './calculator';
import { taxSources } from './tax';

function money(value: number, locale: InvestLocale, currency: string) {
  const intl = locale === 'ar' ? 'ar-MA-u-nu-latn' : locale === 'en' ? 'en-GB' : 'fr-MA';
  return `${new Intl.NumberFormat(intl, { maximumFractionDigits: 0 }).format(Math.round(value))} ${currency}`;
}

function pct(value: number, locale: InvestLocale) {
  const intl = locale === 'ar' ? 'ar-MA-u-nu-latn' : locale === 'en' ? 'en-GB' : 'fr-MA';
  return `${new Intl.NumberFormat(intl, { maximumFractionDigits: 1 }).format(value)} %`;
}

export function InvestCalculator({
  locale,
  initial
}: {
  locale: InvestLocale;
  initial?: Partial<InvestInput>;
}) {
  const copy = INVEST_COPY[locale];
  const [form, setForm] = useState<InvestInput>({ ...DEFAULT_INVEST, ...initial });
  const result = useMemo(() => computeInvestment(form), [form]);
  const currency = form.country === 'AE' ? 'AED' : 'MAD';

  function patch(next: Partial<InvestInput>) {
    setForm((current) => ({ ...current, ...next }));
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
      <form className="grid gap-4 rounded-[28px] border border-[#E7E3DC] bg-white p-5 md:p-7" onSubmit={(event) => event.preventDefault()}>
        <div className="flex flex-wrap gap-2">
          {(['MA', 'AE'] as const).map((country) => (
            <button
              key={country}
              type="button"
              onClick={() => patch({ country, emirate: 'dubai' })}
              className={`inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold ${form.country === country ? 'bg-[#111111] text-white' : 'border border-[#E7E3DC]'}`}
            >
              {country === 'MA' ? copy.morocco : copy.dubai}
            </button>
          ))}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <NumberField label={copy.price} value={form.price} onChange={(price) => patch({ price })} />
          <NumberField label={copy.surface} value={form.surface} onChange={(surface) => patch({ surface })} />
        </div>
        <div className="flex flex-wrap gap-2">
          {(['long', 'short'] as const).map((scenario) => (
            <button
              key={scenario}
              type="button"
              onClick={() => patch({ scenario })}
              className={`inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold ${form.scenario === scenario ? 'bg-[#111111] text-white' : 'border border-[#E7E3DC]'}`}
            >
              {scenario === 'long' ? copy.long : copy.short}
            </button>
          ))}
        </div>
        {form.scenario === 'long' ? (
          <NumberField label={copy.rent} value={form.monthlyRentLong} onChange={(monthlyRentLong) => patch({ monthlyRentLong })} />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            <NumberField label={copy.nightly} value={form.nightlyRate} onChange={(nightlyRate) => patch({ nightlyRate })} />
            <NumberField label={copy.occupancy} value={form.occupancyPct} onChange={(occupancyPct) => patch({ occupancyPct })} />
          </div>
        )}
        <div className="grid gap-3 sm:grid-cols-3">
          <NumberField label={copy.vacancy} value={form.vacancyPct} onChange={(vacancyPct) => patch({ vacancyPct })} />
          <NumberField label={copy.charges} value={form.chargesPct} onChange={(chargesPct) => patch({ chargesPct })} />
          <NumberField label={copy.management} value={form.managementPct} onChange={(managementPct) => patch({ managementPct })} />
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <NumberField label={copy.down} value={form.downPct} onChange={(downPct) => patch({ downPct })} />
          <NumberField label={copy.rate} value={form.ratePct} onChange={(ratePct) => patch({ ratePct })} />
          <NumberField label={copy.years} value={form.years} onChange={(years) => patch({ years })} />
        </div>
        <div className="flex flex-wrap gap-2">
          {(['investment', 'primary'] as const).map((use) => (
            <button
              key={use}
              type="button"
              onClick={() => patch({ use })}
              className={`inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold ${form.use === use ? 'bg-[#111111] text-white' : 'border border-[#E7E3DC]'}`}
            >
              {use === 'investment' ? copy.investment : copy.primary}
            </button>
          ))}
        </div>
        {form.country === 'MA' ? (
          <div className="grid gap-3">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.mre} onChange={(event) => patch({ mre: event.target.checked })} />
              {copy.mre}
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.tanger} onChange={(event) => patch({ tanger: event.target.checked })} />
              {copy.tanger}
            </label>
            <NumberField label={copy.rentalValue} value={form.rentalValueAnnual} onChange={(rentalValueAnnual) => patch({ rentalValueAnnual })} />
            <div className="flex flex-wrap gap-2">
              {(['liberatoire', 'bareme'] as const).map((taxRegime) => (
                <button
                  key={taxRegime}
                  type="button"
                  onClick={() => patch({ taxRegime })}
                  className={`inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold ${form.taxRegime === taxRegime ? 'bg-[#111111] text-white' : 'border border-[#E7E3DC]'}`}
                >
                  {taxRegime === 'liberatoire' ? copy.liberatoire : copy.bareme}
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </form>

      <aside className="rounded-[28px] border border-[#E7E3DC] bg-white p-5 md:p-7">
        <dl className="grid gap-3 sm:grid-cols-2">
          <Stat label={copy.gross} value={pct(result.grossYieldPct, locale)} />
          <Stat label={copy.net} value={pct(result.netYieldPct, locale)} />
          <Stat label={copy.cashflow} value={money(result.monthlyCashflow, locale, currency)} />
          <Stat label={copy.cashOnCash} value={pct(result.cashOnCashPct, locale)} />
          <Stat label={copy.fees} value={money(result.acquisitionFees, locale, currency)} />
          <Stat label={copy.mortgage} value={money(result.monthlyMortgage, locale, currency)} />
          <Stat label={copy.tax} value={money(result.rentalTax, locale, currency)} />
          <Stat label={copy.holding} value={money(result.holdingTax + result.housingFee, locale, currency)} />
        </dl>
        <p className="mt-5 text-xs leading-5 text-[#5C5852]">{copy.disclaimer}</p>
        <ul className="mt-3 space-y-1 text-[11px] leading-5 text-[#5C5852]">
          <li>{taxSources(locale).moroccoIr}</li>
          <li>{taxSources(locale).moroccoHabitation}</li>
          <li>{taxSources(locale).dubaiHousing}</li>
        </ul>
      </aside>
    </div>
  );
}

function NumberField({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return (
    <label className="block text-sm">
      <span className="text-[#5C5852]">{label}</span>
      <input
        type="number"
        value={Number.isFinite(value) ? value : 0}
        onChange={(event) => onChange(Number(event.target.value))}
        className="mt-1 w-full rounded-full border border-[#E7E3DC] px-4 py-2.5"
      />
    </label>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[18px] bg-[#FAF9F6] p-3">
      <dt className="text-[11px] uppercase tracking-[0.12em] text-[#5C5852]">{label}</dt>
      <dd className="mt-1 text-lg font-semibold tabular-nums">{value}</dd>
    </div>
  );
}
