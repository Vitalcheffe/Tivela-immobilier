'use client';

import { useEffect, useMemo, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { FALLBACK_RATES } from '@/lib/constants';
import { convert } from '@/lib/currency';
import { HorizontalBars, SegmentedProgress } from './charts';
import { readPrefs, toggleZoneShortlist, writePrefs, type TivelaPrefs } from './prefs';
import { allZoneRefs, lookupZone, type ZoneRef } from './zone-lookup';

export function InvestmentCockpit({ locale, focusSlug }: { locale: string; focusSlug?: string | null }) {
  const lang = locale === 'en' || locale === 'ar' ? locale : 'fr';
  const [prefs, setPrefs] = useState<TivelaPrefs>(() => readPrefs());
  const [growth, setGrowth] = useState(2);
  const [occupancy, setOccupancy] = useState(92);
  const [rate, setRate] = useState(4.5);
  const [fxShock, setFxShock] = useState(0);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const sync = () => setPrefs(readPrefs());
    sync();
    window.addEventListener('tivela:prefs', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('tivela:prefs', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  useEffect(() => {
    if (focusSlug && lookupZone(focusSlug)) {
      setPrefs(writePrefs({ shortlist: [...new Set([...readPrefs().shortlist, focusSlug])] }));
    }
  }, [focusSlug]);

  const zones = prefs.shortlist.map(lookupZone).filter((zone): zone is ZoneRef => Boolean(zone));
  const catalog = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allZoneRefs()
      .filter((zone) => !q || zone.slug.includes(q) || zone.name[lang].toLowerCase().includes(q) || zone.city.includes(q))
      .slice(0, 8);
  }, [query, lang]);

  const budget = prefs.budget ?? 3_000_000;
  const fx = 1 + fxShock / 100;

  const rows = zones.map((zone) => {
    const price = Math.round(budget * (1 + growth / 100));
    const area = zone.medianPricePerSqm > 0 ? Math.round(price / zone.medianPricePerSqm) : 0;
    const gross = zone.grossYieldPct;
    const occupied = gross * (occupancy / 100);
    const financed = occupied - rate * 0.7;
    const converted =
      zone.currency === prefs.currency
        ? price
        : Math.round(convert(price, zone.currency === 'AED' ? 'MAD' : zone.currency, prefs.currency, FALLBACK_RATES) * (zone.country === 'AE' ? fx : 1));
    return { zone, area, occupied, financed, converted };
  });

  return (
    <section className="tivela-os-panel">
      <h2 className="tivela-os-bento-title">
        {lang === 'en' ? 'Shortlist' : 'Shortlist'}
      </h2>

      <div className="tivela-os-lab-grid">
        <label>
          <span className="tivela-os-kicker">Budget</span>
          <input
            className="tivela-os-slider"
            type="range"
            min={500000}
            max={20000000}
            step={100000}
            value={budget}
            onChange={(e) => setPrefs(writePrefs({ budget: Number(e.target.value) }))}
          />
          <strong>
            {budget.toLocaleString()} {prefs.currency}
          </strong>
        </label>
        <label>
          <span className="tivela-os-kicker">{lang === 'en' ? 'Price growth %' : 'Croissance prix %'}</span>
          <input className="tivela-os-slider" type="range" min={-8} max={8} step={0.5} value={growth} onChange={(e) => setGrowth(Number(e.target.value))} />
          <strong>{growth}%</strong>
        </label>
        <label>
          <span className="tivela-os-kicker">Occupation %</span>
          <input className="tivela-os-slider" type="range" min={60} max={100} value={occupancy} onChange={(e) => setOccupancy(Number(e.target.value))} />
          <strong>{occupancy}%</strong>
        </label>
        <label>
          <span className="tivela-os-kicker">{lang === 'en' ? 'Rate %' : 'Taux %'}</span>
          <input className="tivela-os-slider" type="range" min={1} max={9} step={0.1} value={rate} onChange={(e) => setRate(Number(e.target.value))} />
          <strong>{rate}%</strong>
        </label>
        <label>
          <span className="tivela-os-kicker">FX shock %</span>
          <input className="tivela-os-slider" type="range" min={-15} max={15} value={fxShock} onChange={(e) => setFxShock(Number(e.target.value))} />
          <strong>{fxShock}%</strong>
        </label>
      </div>

      {rows.length === 0 ? (
        null
      ) : (
        <>
          <HorizontalBars
            unit="m²"
            emptyLabel="—"
            series={rows.map((row, index) => ({
              label: row.zone.name[lang],
              value: row.area,
              hint: `${row.zone.medianPricePerSqm.toLocaleString()} ${row.zone.currency}/m² · n=${row.zone.sampleCount} · rendement occupé ${row.occupied.toFixed(1)}%`,
              hot: index === 0
            }))}
          />
          <div style={{ marginTop: 12 }}>
            <SegmentedProgress filled={Math.min(rows.length, 8)} total={8} tone="pink" />
          </div>
          <ul className="tivela-os-cover-list">
            {rows.map((row) => (
              <li key={row.zone.slug}>
                {row.zone.name[lang]} · {row.converted.toLocaleString()} {prefs.currency} ·{' '}
                <Link href={`/carte?hub=${row.zone.country}&zone=${row.zone.slug}&budget=${budget}&currency=${prefs.currency}`}>Carte</Link>
                {' · '}
                <Link href={`/simulateur?zone=${row.zone.slug}&budget=${budget}&currency=${prefs.currency}`}>Simulateur</Link>
                {' · '}
                <button type="button" className="tivela-os-btn tivela-os-btn-ghost" onClick={() => setPrefs(toggleZoneShortlist(row.zone.slug))}>
                  Retirer
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      <label style={{ display: 'block', marginTop: 12 }}>
        <span className="tivela-os-kicker">{lang === 'en' ? 'Add a zone' : 'Ajouter une zone'}</span>
        <input className="tivela-os-input" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="anfa-prestige, palm…" />
      </label>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
        {catalog.map((zone) => (
          <button key={zone.slug} type="button" className="tivela-os-btn tivela-os-btn-ghost" onClick={() => setPrefs(toggleZoneShortlist(zone.slug))}>
            {prefs.shortlist.includes(zone.slug) ? '✓ ' : '+ '}
            {zone.name[lang]}
          </button>
        ))}
      </div>
    </section>
  );
}
