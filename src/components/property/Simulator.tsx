'use client';

import { useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { useCurrency } from '@/components/providers/CurrencyProvider';
import { FINANCE_RATES } from '@/lib/constants';
import type { PaymentStep, Property } from '@/lib/types';

/**
 * Simulateur interactif de rendement & plan de paiement.
 * Tous les montants se convertissent instantanément dans la devise active (MAD/AED/EUR/USD).
 */
export function Simulator({ property }: { property: Property }) {
  const t = useTranslations('property');
  const { code, fmt, convertTo } = useCurrency();

  // État exprimé dans la devise du bien, converti à l'affichage
  const [price, setPrice] = useState(property.base_price);
  const [downPct, setDownPct] = useState(20);
  const [rate, setRate] = useState(FINANCE_RATES[property.currency] ?? 0.045);
  const [years, setYears] = useState(15);
  const [rent, setRent] = useState(Math.round((property.base_price * (property.estimated_yield / 100)) / 12));
  const [charges, setCharges] = useState(12);

  const base = useMemo(() => {
    const down = price * (downPct / 100);
    const loan = price - down;
    const r = rate / 12;
    const n = years * 12;
    const monthly = r > 0 ? (loan * r) / (1 - Math.pow(1 + r, -n)) : loan / n;
    const gross = (rent * 12) / price;
    const net = (rent * 12 * (1 - charges / 100)) / price;
    const cashflow = rent * (1 - charges / 100) - monthly;
    return { down, loan, monthly, gross, net, cashflow };
  }, [price, downPct, rate, years, rent, charges]);

  const pct = (v: number) => `${v.toFixed(2)}%`;
  const money = (v: number) => fmt(v, property.currency, { compact: false });

  const sliders: {
    label: string; value: string; min: number; max: number; step: number;
    get: number; set: (n: number) => void; format: (n: number) => string;
  }[] = [
    {
      label: t('simulator_price'),
      value: money(price), min: property.base_price * 0.7, max: property.base_price * 1.5,
      step: Math.max(1000, Math.round((property.base_price * 1.5 - property.base_price * 0.7) / 100)),
      get: price, set: setPrice, format: money
    },
    {
      label: t('simulator_down'),
      value: `${downPct}% · ${money(base.down)}`,
      min: 10, max: 70, step: 5,
      get: downPct, set: setDownPct, format: (n) => `${n}%`
    },
    {
      label: `${t('simulator_rate')} — ${pct(rate * 100)}`,
      value: '', min: 2, max: 8, step: 0.1,
      get: rate * 100, set: (n) => setRate(n / 100), format: (n) => `${n.toFixed(1)}%`
    },
    {
      label: `${t('simulator_years')} — ${years}`,
      value: '', min: 5, max: 25, step: 1,
      get: years, set: setYears, format: (n) => `${n}`
    },
    {
      label: t('simulator_rent'),
      value: money(rent), min: Math.round(rent * 0.5), max: Math.round(rent * 1.8), step: Math.max(100, Math.round(rent / 50)),
      get: rent, set: setRent, format: money
    },
    {
      label: `${t('simulator_charges')} — ${charges}%`,
      value: '', min: 0, max: 30, step: 1,
      get: charges, set: setCharges, format: (n) => `${n}%`
    }
  ];

  return (
    <div className="rounded-[4px] border border-limestone/12 bg-charcoal overflow-hidden">
      <div className="px-6 md:px-8 py-6 border-b border-limestone/10 bg-charcoal-2">
        <h3 className="font-display text-2xl font-medium text-alabaster">{t('simulator_title')}</h3>
        <p className="mt-1.5 text-[12px] text-slate">
          <span className="text-brass tabular-nums">{code}</span> — devise active, conversion instantanée
        </p>
      </div>

      <div className="p-6 md:p-8 grid gap-8 lg:grid-cols-[1.15fr_1fr]">
        {/* Curseurs */}
        <div className="space-y-6">
          {sliders.map((s) => (
            <label key={s.label} className="block">
              <span className="flex items-baseline justify-between text-[12px] text-alabaster/75 mb-2">
                <span>{s.label}</span>
                {s.value ? <span className="text-brass font-medium tabular-nums">{s.value}</span> : null}
              </span>
              <input
                type="range"
                min={s.min}
                max={s.max}
                step={s.step}
                value={s.get}
                onChange={(e) => s.set(Number(e.target.value))}
                className="w-full accent-[#B89B5E]"
              />
            </label>
          ))}
        </div>

        {/* Résultats */}
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-[3px] bg-obsidian/70 border border-limestone/10 p-4">
              <p className="text-[10px] uppercase tracking-[0.18em] text-slate mb-1.5">{t('simulator_gross')}</p>
              <p className={`text-xl font-semibold tabular-nums ${base.gross >= 0.05 ? 'text-brass' : 'text-alabaster'}`}>{pct(base.gross * 100)}</p>
            </div>
            <div className="rounded-[3px] bg-obsidian/70 border border-limestone/10 p-4">
              <p className="text-[10px] uppercase tracking-[0.18em] text-slate mb-1.5">{t('simulator_net')}</p>
              <p className={`text-xl font-semibold tabular-nums ${base.net >= 0.04 ? 'text-brass' : 'text-alabaster'}`}>{pct(base.net * 100)}</p>
            </div>
            <div className="rounded-[3px] bg-obsidian/70 border border-limestone/10 p-4">
              <p className="text-[10px] uppercase tracking-[0.18em] text-slate mb-1.5">{t('simulator_monthly')}</p>
              <p className="text-[15px] font-semibold text-alabaster tabular-nums">{money(base.monthly)}</p>
            </div>
            <div className="rounded-[3px] bg-obsidian/70 border border-limestone/10 p-4">
              <p className="text-[10px] uppercase tracking-[0.18em] text-slate mb-1.5">{t('simulator_cashflow')}</p>
              <p className={`text-[15px] font-semibold tabular-nums ${base.cashflow >= 0 ? 'text-brass' : 'text-red-400/80'}`}>
                {base.cashflow >= 0 ? '+' : ''}{money(base.cashflow)}
              </p>
            </div>
          </div>

          {/* Échéancier promoteur */}
          {property.payment_plan.length > 0 ? (
            <div className="rounded-[3px] bg-obsidian/70 border border-limestone/10 p-4 mt-1">
              <p className="text-[10px] uppercase tracking-[0.18em] text-slate mb-3">{t('simulator_schedule')}</p>
              <div className="space-y-2.5">
                {property.payment_plan.map((step: PaymentStep, i) => {
                  const amount = convertTo(price * (step.pct / 100), property.currency);
                  return (
                    <div key={i} className="flex items-center gap-3">
                      <span className="w-8 text-[11px] text-brass tabular-nums">{step.pct}%</span>
                      <div className="flex-1 h-1.5 rounded-full bg-limestone/10 overflow-hidden">
                        <div className="h-full rounded-full bg-brass/70" style={{ width: `${step.pct}%` }} />
                      </div>
                      <span className="text-[12px] text-alabaster/80 tabular-nums w-24 text-end">
                        {fmt(amount, code, { compact: false })}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : null}

          <p className="text-[10.5px] text-slate/70 leading-relaxed">{t('simulator_disclaimer')}</p>
        </div>
      </div>
    </div>
  );
}
