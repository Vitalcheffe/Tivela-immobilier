'use client';

import { useMemo, useState } from 'react';
import {
  EMPTY_FILTERS,
  PAYMENT_PLANS,
  developments,
  filterDevelopments,
  type DevelopmentFilters,
  type DevLocale,
  type DevMarket,
  type GoldenVisaFilter,
  type PaymentPlanId,
  type PriceBand
} from '@/data/developments';
import { DevelopmentCard } from '@/components/developments/DevelopmentCard';
import { HUB_COPY, planLabel } from '@/components/developments/copy';

function FilterSelect({
  label,
  value,
  onChange,
  options
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: [string, string][];
}) {
  return (
    <label className="block">
      <span className="field-label">{label}</span>
      <select className="input" value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map(([id, text]) => (
          <option key={id} value={id}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );
}

export function DevelopmentsHub({ locale }: { locale: DevLocale }) {
  const t = HUB_COPY[locale];
  const [filters, setFilters] = useState<DevelopmentFilters>(EMPTY_FILTERS);
  const results = useMemo(() => filterDevelopments(developments, filters), [filters]);

  function patch(partial: Partial<DevelopmentFilters>) {
    setFilters((prev) => ({ ...prev, ...partial }));
  }

  return (
    <div>
      <div className="rounded-card border border-line bg-white p-4 shadow-card md:p-5">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <FilterSelect
            label={t.market}
            value={filters.market}
            onChange={(v) => patch({ market: v as DevMarket | 'all' })}
            options={[
              ['all', t.allMarkets],
              ['MA', t.morocco],
              ['AE', t.dubai]
            ]}
          />
          <FilterSelect
            label={t.payment}
            value={filters.paymentPlan}
            onChange={(v) => patch({ paymentPlan: v as PaymentPlanId | 'all' })}
            options={[['all', t.allPlans], ...PAYMENT_PLANS.map((plan) => [plan, planLabel(locale, plan)] as [string, string])]}
          />
          <FilterSelect
            label={t.goldenVisa}
            value={filters.goldenVisa}
            onChange={(v) => patch({ goldenVisa: v as GoldenVisaFilter })}
            options={[
              ['all', t.allVisa],
              ['eligible', t.visaOnly]
            ]}
          />
          <FilterSelect
            label={t.price}
            value={filters.priceBand}
            onChange={(v) => patch({ priceBand: v as PriceBand })}
            options={[
              ['all', t.allPrices],
              ['under_5m', t.under5],
              ['5_10m', t.mid],
              ['over_10m', t.over10]
            ]}
          />
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted">
            <span className="font-semibold tabular-nums text-ink">{results.length}</span> {t.results}
          </p>
          <button type="button" className="btn-ghost !px-3 !py-2 text-sm" onClick={() => setFilters(EMPTY_FILTERS)}>
            {t.reset}
          </button>
        </div>
      </div>

      {results.length === 0 ? (
        <p className="mt-10 text-center text-sm text-muted">{t.empty}</p>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {results.map((development) => (
            <DevelopmentCard key={development.slug} locale={locale} development={development} />
          ))}
        </div>
      )}
    </div>
  );
}
