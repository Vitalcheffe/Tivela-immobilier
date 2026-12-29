'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { COPY } from './copy';
import { InvestmentComparator } from './InvestmentComparator';
import { MoroccoDubaiPriceExplorer } from './MoroccoDubaiPriceExplorer';
import {
  DEFAULT_BUDGET,
  DEFAULT_ZONE_A,
  DEFAULT_ZONE_B,
  clampBudget,
  parseZoneId,
  type CarteLocale,
  type PriceUnit
} from './zones';

interface CarteExperienceProps {
  locale: CarteLocale;
  initialA?: string;
  initialB?: string;
  initialBudget?: string;
}

export function CarteExperience({ locale, initialA, initialB, initialBudget }: CarteExperienceProps) {
  const copy = COPY[locale];
  const [unit, setUnit] = useState<PriceUnit>('MAD');
  const [zoneA, setZoneA] = useState(() => parseZoneId(initialA, DEFAULT_ZONE_A));
  const [zoneB, setZoneB] = useState(() => parseZoneId(initialB, DEFAULT_ZONE_B));
  const [budgetMad, setBudgetMad] = useState(() => clampBudget(initialBudget ? Number(initialBudget) : DEFAULT_BUDGET));

  const syncUrl = useCallback((a: string, b: string, budget: number) => {
    const url = new URL(window.location.href);
    url.searchParams.set('a', a);
    url.searchParams.set('b', b);
    url.searchParams.set('budget', String(budget));
    window.history.replaceState(null, '', url.toString());
  }, []);

  useEffect(() => {
    syncUrl(zoneA, zoneB, budgetMad);
  }, [zoneA, zoneB, budgetMad, syncUrl]);

  const onCompare = useCallback((slot: 'a' | 'b', zoneId: string) => {
    if (slot === 'a') setZoneA(zoneId);
    else setZoneB(zoneId);
    document.getElementById('comparateur')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const header = useMemo(() => copy, [copy]);

  return (
    <div className="overflow-x-hidden">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto max-w-site px-4 py-14 md:px-6 md:py-20">
          <p className="eyebrow">{header.eyebrow}</p>
          <h1 className="mt-4 max-w-4xl font-display text-4xl font-semibold leading-[1.05] md:text-6xl">{header.title}</h1>
          <p className="mt-5 max-w-2xl text-base text-muted md:text-lg">{header.subtitle}</p>
          <p className="mt-4 text-xs text-muted">{header.disclaimer}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#explorateur" className="btn-primary">
              {header.explorerTitle}
            </a>
            <a href="#comparateur" className="btn-secondary">
              {header.comparatorTitle}
            </a>
          </div>
        </div>
      </header>

      <MoroccoDubaiPriceExplorer locale={locale} unit={unit} onUnitChange={setUnit} onCompare={onCompare} />
      <InvestmentComparator
        locale={locale}
        unit={unit}
        zoneA={zoneA}
        zoneB={zoneB}
        budgetMad={budgetMad}
        onZoneA={setZoneA}
        onZoneB={setZoneB}
        onBudgetMad={(value) => setBudgetMad(clampBudget(value))}
      />

      <section className="border-t border-line">
        <div className="mx-auto max-w-site px-4 py-12 md:px-6">
          <p className="eyebrow">{copy.methodTitle}</p>
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted">{copy.methodBody}</p>
          <p className="mt-4 text-xs uppercase tracking-[0.14em] text-muted">{copy.sources}</p>
        </div>
      </section>
    </div>
  );
}
