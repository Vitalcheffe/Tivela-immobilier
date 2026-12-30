'use client';

import { useMemo, useState } from 'react';
import {
  MARKET_CONTEXT_META,
  MOROCCO_CITY_MEDIANS,
  UAE_EMIRATES,
  UAE_ZONE_MEDIANS,
  areaForBudget,
  type CityMedian
} from './market-context';
import { HatchedRange } from './charts';
import { osCopy } from './copy';

type Hub = 'MA' | 'AE' | 'compare';

export function MarketBoard({ locale }: { locale: string }) {
  const copy = osCopy(locale);
  const lang = locale === 'en' || locale === 'ar' ? locale : 'fr';
  const [hub, setHub] = useState<Hub>('compare');
  const [budget, setBudget] = useState(3_000_000);
  const rows: CityMedian[] = useMemo(
    () => (hub === 'MA' ? MOROCCO_CITY_MEDIANS : hub === 'AE' ? UAE_ZONE_MEDIANS : [...MOROCCO_CITY_MEDIANS.slice(0, 4), ...UAE_ZONE_MEDIANS.slice(0, 4)]),
    [hub]
  );

  const series = useMemo(
    () =>
      (hub === 'AE' ? UAE_ZONE_MEDIANS : MOROCCO_CITY_MEDIANS)
        .filter((row) => row.medianPerSqm != null)
        .map((row) => ({
          label: row.name[lang].slice(0, 8),
          a: row.medianPerSqm ?? 0,
          b: Math.round((row.medianPerSqm ?? 0) * 0.75)
        })),
    [hub, lang]
  );

  return (
    <section className="tivela-os-panel">
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <div>
          <p className="tivela-os-kicker">{copy.both}</p>
          <h2 className="tivela-os-title" style={{ fontSize: 28 }}>
            {lang === 'en' ? 'What a budget can buy' : lang === 'ar' ? 'ماذا تشتري الميزانية' : 'Ce qu’un budget peut acheter'}
          </h2>
        </div>
        <div className="tivela-os-period">
          {([
            ['MA', copy.morocco],
            ['AE', copy.uae],
            ['compare', copy.both]
          ] as const).map(([id, label]) => (
            <button key={id} type="button" className={hub === id ? 'is-active' : ''} onClick={() => setHub(id)}>
              {label}
            </button>
          ))}
        </div>
      </div>
      <label style={{ display: 'block', marginTop: 14 }}>
        <span className="tivela-os-kicker">{lang === 'ar' ? 'الميزانية' : 'Budget'}</span>
        <input className="tivela-os-input" type="number" value={budget} onChange={(e) => setBudget(Number(e.target.value) || 0)} />
      </label>
      <p className="tivela-os-lead">
        {MARKET_CONTEXT_META.moroccoBias} {MARKET_CONTEXT_META.uaeNote}
      </p>
      <HatchedRange series={series} emptyLabel={copy.emptyChart} />
      <div style={{ overflowX: 'auto', marginTop: 12 }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr>
              <th style={{ textAlign: 'start', padding: 8 }}>Zone</th>
              <th style={{ textAlign: 'start', padding: 8 }}>Médiane / m²</th>
              <th style={{ textAlign: 'start', padding: 8 }}>n</th>
              <th style={{ textAlign: 'start', padding: 8 }}>m² ≈ budget ÷ médiane</th>
              <th style={{ textAlign: 'start', padding: 8 }}>Source</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} style={{ borderTop: '1px solid var(--os-line)' }}>
                <td style={{ padding: 8 }}>{row.name[lang]}</td>
                <td style={{ padding: 8 }}>
                  {row.medianPerSqm == null ? '—' : `${row.medianPerSqm.toLocaleString()} ${row.currency}`}
                </td>
                <td style={{ padding: 8 }}>{row.sample ?? '—'}</td>
                <td style={{ padding: 8 }}>{areaForBudget(budget, row.medianPerSqm) ?? '—'}</td>
                <td style={{ padding: 8, color: 'var(--os-muted)' }}>
                  {row.kind === 'asking' ? 'prix demandé' : 'indicatif'} · {row.asOf}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {hub !== 'MA' ? (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
          {UAE_EMIRATES.map((emirate) => (
            <span key={emirate.id} className={`tivela-os-chip${emirate.covered ? '' : ' tivela-os-chip-orange'}`}>
              {emirate.name[lang]}
              {emirate.covered ? '' : ' · couverture prix absente'}
            </span>
          ))}
        </div>
      ) : null}
    </section>
  );
}
