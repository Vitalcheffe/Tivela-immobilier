'use client';

import { useMemo, useState } from 'react';
import { FALLBACK_RATES } from '@/lib/constants';
import { convert } from '@/lib/currency';
import {
  MOROCCO_CITY_MEDIANS,
  MOROCCO_FEE_LINES,
  UAE_ZONE_MEDIANS,
  areaForBudget
} from './market-context';
import { HorizontalBars, SegmentedProgress } from './charts';

type Scenario = 'cautious' | 'base' | 'stretch';

const SCENARIO_FACTOR: Record<Scenario, number> = {
  cautious: 0.9,
  base: 1,
  stretch: 1.1
};

export function ScenarioLab({ locale }: { locale: string }) {
  const lang = locale === 'en' || locale === 'ar' ? locale : 'fr';
  const [budgetMad, setBudgetMad] = useState(3_000_000);
  const [downPct, setDownPct] = useState(30);
  const [rentYield, setRentYield] = useState(4.5);
  const [scenario, setScenario] = useState<Scenario>('base');

  const liveBudget = Math.round(budgetMad * SCENARIO_FACTOR[scenario]);
  const budgetAed = Math.round(convert(liveBudget, 'MAD', 'AED', FALLBACK_RATES));

  const moroccoFees = MOROCCO_FEE_LINES.reduce((sum, line) => sum + liveBudget * line.rate, 0);
  const casa = MOROCCO_CITY_MEDIANS[0];
  const jvc = UAE_ZONE_MEDIANS.find((z) => z.id === 'jvc') ?? UAE_ZONE_MEDIANS[0];
  const casaArea = areaForBudget(liveBudget, casa.medianPerSqm);
  const jvcArea = areaForBudget(budgetAed, jvc.medianPerSqm);
  const cash = Math.round(liveBudget * (downPct / 100) + moroccoFees);
  const annualRent = Math.round(liveBudget * (rentYield / 100));

  const bars = useMemo(
    () => [
      { label: casa.name[lang], value: casaArea ?? 0, hint: `${casa.medianPerSqm?.toLocaleString()} MAD/m² · n=${casa.sample}`, hot: true },
      { label: jvc.name[lang], value: jvcArea ?? 0, hint: `${jvc.medianPerSqm?.toLocaleString()} AED/m² · n=${jvc.sample}` }
    ],
    [casa, jvc, casaArea, jvcArea, lang]
  );

  return (
    <section className="tivela-os-panel tivela-os-lab">
      <div className="tivela-os-bento-head">
        <h2 className="tivela-os-bento-title">
          {lang === 'en' ? 'Same budget, two markets' : lang === 'ar' ? 'نفس الميزانية، سوقان' : 'Même budget, deux marchés'}
        </h2>
        <div className="tivela-os-period">
          {([
            ['cautious', lang === 'en' ? 'Cautious' : 'Prudent'],
            ['base', lang === 'en' ? 'Base' : 'Base'],
            ['stretch', lang === 'en' ? 'Stretch' : 'Haut']
          ] as const).map(([id, label]) => (
            <button key={id} type="button" className={scenario === id ? 'is-active' : ''} onClick={() => setScenario(id)}>
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="tivela-os-lab-grid">
        <label>
          <span className="tivela-os-kicker">Budget MAD</span>
          <input className="tivela-os-slider" type="range" min={800_000} max={20_000_000} step={100_000} value={budgetMad} onChange={(e) => setBudgetMad(Number(e.target.value))} />
          <strong>{liveBudget.toLocaleString()} MAD</strong>
        </label>
        <label>
          <span className="tivela-os-kicker">{lang === 'en' ? 'Down payment' : 'Apport'}</span>
          <input className="tivela-os-slider" type="range" min={10} max={100} step={5} value={downPct} onChange={(e) => setDownPct(Number(e.target.value))} />
          <strong>{downPct}%</strong>
        </label>
        <label>
          <span className="tivela-os-kicker">{lang === 'en' ? 'Gross yield assumption' : 'Rendement brut hypothèse'}</span>
          <input className="tivela-os-slider" type="range" min={2} max={9} step={0.1} value={rentYield} onChange={(e) => setRentYield(Number(e.target.value))} />
          <strong>{rentYield.toFixed(1)}%</strong>
        </label>
      </div>

      <div className="tivela-os-lab-kpis">
        <article>
          <p className="tivela-os-kicker">Cash Maroc</p>
          <p className="tivela-os-kpi">{cash.toLocaleString()}</p>
        </article>
        <article>
          <p className="tivela-os-kicker">Casablanca</p>
          <p className="tivela-os-kpi">{casaArea ?? '—'} m²</p>
        </article>
        <article>
          <p className="tivela-os-kicker">JVC · Dubai</p>
          <p className="tivela-os-kpi">{jvcArea ?? '—'} m²</p>
        </article>
        <article>
          <p className="tivela-os-kicker">{lang === 'en' ? 'Rent / year' : 'Loyer / an'}</p>
          <p className="tivela-os-kpi">{annualRent.toLocaleString()}</p>
        </article>
      </div>

      <HorizontalBars series={bars} emptyLabel="—" unit="m²" />
      <div style={{ marginTop: 14 }}>
        <SegmentedProgress filled={Math.round(downPct / 5)} total={20} tone="cobalt" />
      </div>
    </section>
  );
}
