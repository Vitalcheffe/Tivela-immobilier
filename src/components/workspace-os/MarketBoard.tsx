'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import {
  DUBAI_BUYER_FEE_LINES,
  MOROCCO_CITY_MEDIANS,
  MOROCCO_FEE_LINES,
  UAE_EMIRATES,
  UAE_ZONE_MEDIANS,
  areaForBudget,
  type CityMedian
} from './market-context';
import { DonutChart, HorizontalBars, SegmentedProgress } from './charts';
import { osCopy } from './copy';
import { readPrefs, writePrefs } from './prefs';

type Hub = 'MA' | 'AE' | 'compare';

const ZONE_PHOTOS: Record<string, string> = {
  casablanca: '/media/editorial/villa-horizon.jpg',
  rabat: '/media/editorial/villa-white-pool.jpg',
  marrakech: '/media/editorial/morocco-riad.jpg',
  tanger: '/media/editorial/villa-terrace-white.jpg',
  agadir: '/media/editorial/villa-pool-modern.jpg',
  bouskoura: '/media/editorial/villa-timber-garden.jpg',
  fes: '/media/editorial/morocco-palmeraie.jpg',
  oujda: '/media/editorial/house-porch.jpg',
  'palm-jumeirah': '/media/editorial/dubai-palm.jpg',
  'downtown-dubai': '/media/editorial/dubai-burj.jpg',
  'dubai-marina': '/media/editorial/dubai-marina.jpg',
  jvc: '/media/editorial/dubai-skyline.jpg',
  saadiyat: '/media/editorial/dubai-aerial.jpg',
  'al-reem': '/media/editorial/villa-glass-dusk.jpg',
  'al-marjan': '/media/editorial/villa-pool-white.jpg',
  aljada: '/media/editorial/villa-dusk.jpg'
};

const DOWN_PCT = 30;

function formatBudget(value: number, locale: string) {
  return new Intl.NumberFormat(locale === 'ar' ? 'ar-MA' : locale === 'en' ? 'en-GB' : 'fr-MA', {
    maximumFractionDigits: 0
  }).format(value);
}

function compactCash(value: number, locale: string) {
  if (value >= 1_000_000) {
    const millions = value / 1_000_000;
    const formatted = new Intl.NumberFormat(locale === 'ar' ? 'ar-MA' : locale === 'en' ? 'en-GB' : 'fr-MA', {
      maximumFractionDigits: 2,
      minimumFractionDigits: 2
    }).format(millions);
    return `${formatted} M`;
  }
  return formatBudget(value, locale);
}

function shortCity(label: string) {
  const map: Record<string, string> = {
    Casablanca: 'Casa',
    Marrakech: 'Marr',
    'Palm Jumeirah': 'Palm',
    'Downtown Dubai': 'DT',
    'Dubai Marina': 'Marina',
    'Saadiyat, Abou Dabi': 'Saad',
    'Saadiyat, Abu Dhabi': 'Saad',
    'Al Reem, Abou Dabi': 'Reem',
    'Al Reem, Abu Dhabi': 'Reem',
    'Al Marjan, RAK': 'RAK',
    'Aljada, Charjah': 'Jada',
    'Aljada, Sharjah': 'Jada'
  };
  return map[label] ?? label.slice(0, 4);
}

function feeRate(hub: Hub) {
  if (hub === 'AE') return DUBAI_BUYER_FEE_LINES.reduce((sum, line) => sum + line.rate, 0);
  return MOROCCO_FEE_LINES.reduce((sum, line) => sum + line.rate, 0);
}

export function MarketBoard({ locale }: { locale: string }) {
  const copy = osCopy(locale);
  const lang = locale === 'en' || locale === 'ar' ? locale : 'fr';
  const [hub, setHub] = useState<Hub>('compare');
  const [budget, setBudget] = useState(3_000_000);

  useEffect(() => {
    const sync = () => {
      const prefs = readPrefs();
      setHub(prefs.hub);
      if (prefs.budget && prefs.budget > 0) setBudget(prefs.budget);
    };
    sync();
    window.addEventListener('tivela:prefs', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('tivela:prefs', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const pool: CityMedian[] = useMemo(
    () => (hub === 'AE' ? UAE_ZONE_MEDIANS : hub === 'MA' ? MOROCCO_CITY_MEDIANS : [...MOROCCO_CITY_MEDIANS.slice(0, 3), ...UAE_ZONE_MEDIANS.slice(0, 3)]),
    [hub]
  );
  const currency = hub === 'AE' ? 'AED' : 'MAD';
  const sliderMax = hub === 'AE' ? 12_000_000 : 20_000_000;
  const sliderMin = hub === 'AE' ? 400_000 : 800_000;

  const bars = useMemo(
    () =>
      pool
        .map((row) => ({
          label: row.name[lang],
          value: areaForBudget(budget, row.medianPerSqm) ?? 0,
          hot: false
        }))
        .filter((row) => row.value > 0)
        .sort((a, b) => b.value - a.value)
        .map((row, index) => ({ ...row, hot: index === 0 })),
    [pool, budget, lang]
  );

  const best = bars[0];
  const photos = pool.slice(0, 3);
  const fees = Math.round(budget * feeRate(hub));
  const down = Math.round(budget * (DOWN_PCT / 100));
  const credit = Math.max(0, budget - down);
  const cash = down + fees;
  const cashLabel = lang === 'en' ? 'Cash needed' : lang === 'ar' ? 'السيولة' : 'Cash à prévoir';

  return (
    <div className="tivela-os-bento" data-skel="bento">
      <section className="tivela-os-panel tivela-os-bento-budget" data-skel="budget">
        <div className="tivela-os-bento-head">
          <p className="tivela-os-kicker">{lang === 'en' ? 'Budget' : lang === 'ar' ? 'الميزانية' : 'Budget'}</p>
          <div className="tivela-os-period">
            {([
              ['MA', copy.morocco],
              ['AE', copy.uae],
              ['compare', copy.both]
            ] as const).map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={hub === id ? 'is-active' : ''}
                onClick={() => {
                  setHub(id);
                  const nextBudget = id === 'AE' ? 2_000_000 : 3_000_000;
                  setBudget(nextBudget);
                  writePrefs({ hub: id, budget: nextBudget, currency: id === 'AE' ? 'AED' : 'MAD' });
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <p className="tivela-os-kpi">
          {formatBudget(budget, locale)} <span>{currency}</span>
        </p>
        <p className="tivela-os-delta">
          {best ? `${best.value} m² · ${best.label}` : '—'}
        </p>
        <label className="tivela-os-slider">
          <span className="sr-only">{lang === 'ar' ? 'الميزانية' : 'Budget'}</span>
          <input
            type="range"
            min={sliderMin}
            max={sliderMax}
            step={hub === 'AE' ? 50_000 : 100_000}
            value={Math.min(sliderMax, Math.max(sliderMin, budget))}
            onChange={(event) => {
              const next = Number(event.target.value);
              setBudget(next);
              writePrefs({ budget: next, hub });
            }}
          />
        </label>
        <GradientMini
          series={bars.slice(0, 6).map((row) => ({
            label: row.label,
            short: shortCity(row.label),
            value: row.value,
            hot: row.hot
          }))}
        />
      </section>

      <section className="tivela-os-panel tivela-os-bento-zones" data-skel="zones">
        <div className="tivela-os-bento-head">
          <h2>{lang === 'en' ? 'What this budget can buy' : lang === 'ar' ? 'ماذا تشتري هذه الميزانية' : 'Ce que ce budget peut acheter'}</h2>
          <Link href="/carte?hub=compare" className="tivela-os-btn tivela-os-btn-ink">
            {lang === 'en' ? 'Map' : lang === 'ar' ? 'الخريطة' : 'Carte'}
          </Link>
        </div>
        <div className="tivela-os-photo-row">
          {photos.map((zone) => {
            const area = areaForBudget(budget, zone.medianPerSqm);
            return (
              <article key={zone.id} className="tivela-os-photo-card">
                <div className="tivela-os-photo">
                  <Image src={ZONE_PHOTOS[zone.id] ?? '/media/editorial/villa-horizon.jpg'} alt={zone.name[lang]} fill sizes="240px" className="object-cover" />
                  <span className="tivela-os-chip tivela-os-chip-onphoto">
                    {zone.market === 'AE' ? copy.uae : copy.morocco}
                  </span>
                </div>
                <h3>{zone.name[lang]}</h3>
                <p>
                  {zone.medianPerSqm?.toLocaleString()} {zone.currency}/m²
                </p>
                <div className="tivela-os-photo-foot">
                  <strong>{area ?? '—'} m²</strong>
                  <Link href={`/marche`} className="tivela-os-btn tivela-os-btn-ink">
                    {lang === 'en' ? 'Explore' : lang === 'ar' ? 'استكشف' : 'Explorer'}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <div className="tivela-os-bento-foot">
      <section className="tivela-os-panel">
        <p className="tivela-os-kicker">{cashLabel}</p>
        <DonutChart
          emptyLabel={copy.emptyChart}
          center={compactCash(cash, locale)}
          caption={currency}
          slices={[
            { label: lang === 'en' ? 'Down payment' : lang === 'ar' ? 'الدفعة' : 'Apport', value: down, color: '#2f55ff' },
            { label: lang === 'en' ? 'Fees' : lang === 'ar' ? 'الرسوم' : 'Frais', value: fees, color: '#ff5fa8' },
            { label: lang === 'en' ? 'Loan' : lang === 'ar' ? 'القرض' : 'Crédit', value: credit, color: '#3ccb7f' }
          ]}
        />
      </section>

      <section className="tivela-os-panel">
        <p className="tivela-os-kicker">{lang === 'en' ? 'Area by city' : 'Surface par ville'}</p>
        <h2 className="tivela-os-bento-title">{lang === 'en' ? 'Square metres for this budget' : 'm² pour ce budget'}</h2>
        <HorizontalBars series={bars.slice(0, 6)} emptyLabel={copy.emptyChart} unit="m²" />
      </section>

      <section className="tivela-os-panel">
        <p className="tivela-os-kicker">{lang === 'en' ? 'Coverage' : 'Couverture'}</p>
        <h2 className="tivela-os-bento-title">{lang === 'en' ? 'Seven emirates' : 'Sept émirats'}</h2>
        <SegmentedProgress filled={UAE_EMIRATES.filter((e) => e.covered).length} total={7} tone="cobalt" />
        <ul className="tivela-os-cover-list tivela-os-cover-compact">
          {UAE_EMIRATES.map((emirate) => (
            <li key={emirate.id}>
              <span className={emirate.covered ? 'is-on' : ''} />
              {emirate.name[lang]}
            </li>
          ))}
        </ul>
      </section>
      </div>
    </div>
  );
}

function GradientMini({ series }: { series: { label: string; short: string; value: number; hot?: boolean }[] }) {
  const max = Math.max(...series.map((s) => s.value), 1);
  return (
    <div>
      <div className="tivela-os-bars tivela-os-bars-mini" role="img" aria-label={series.map((item) => `${item.label} ${item.value} m²`).join(', ')}>
        {series.map((item) => (
          <span
            key={item.label}
            className={`tivela-os-bar${item.hot ? ' is-hot' : ''}`}
            style={{ height: `${Math.max(12, (item.value / max) * 100)}%` }}
            title={`${item.label} ${item.value} m²`}
          />
        ))}
      </div>
      <div className="tivela-os-bars-labels">
        {series.map((item) => (
          <span key={item.label} title={`${item.label} ${item.value} m²`}>
            {item.short}
          </span>
        ))}
      </div>
    </div>
  );
}
