'use client';

import { useMemo, useState } from 'react';
import { Link } from '@/i18n/navigation';
import type { ZoneMedian } from '@/lib/data';
import { zoneNameOf, zonePathOf } from '@/lib/market/zone-label';
import { formatNumber, formatPercent } from '@/lib/currency';
import { AnimatedFigure } from './AnimatedFigure';
import { areaForBudget } from '@/lib/market/compare-currency';
import { useCurrency } from '@/components/providers/CurrencyProvider';
import { ARGUMENT_COPY, type ArgumentLocale } from './copy';
import { ModuleFrame } from './ModuleFrame';

export function MatchExplainer({
  locale,
  zones,
  compact = false
}: {
  locale: ArgumentLocale;
  zones: ZoneMedian[];
  compact?: boolean;
}) {
  const t = ARGUMENT_COPY[locale];
  const { code, rates } = useCurrency();
  const [goal, setGoal] = useState<'invest' | 'live'>('invest');
  const [budget, setBudget] = useState(code === 'AED' ? 1_200_000 : 3_000_000);

  const ranked = useMemo(() => {
    return zones
      .map((zone) => {
        const area = areaForBudget(budget, code, zone, rates);
        const reasons: string[] = [];
        let score = 0;
        if (area >= 70 && area <= 160) {
          score += 30;
          reasons.push(locale === 'en' ? `${formatNumber(Math.round(area), locale)} m², a usable size` : locale === 'ar' ? `${formatNumber(Math.round(area), locale)} م²، مساحة صالحة` : `${formatNumber(Math.round(area), locale)} m², une surface utilisable`);
        } else if (area >= 40) {
          score += 14;
          reasons.push(locale === 'en' ? `${formatNumber(Math.round(area), locale)} m² with this budget` : locale === 'ar' ? `${formatNumber(Math.round(area), locale)} م² بهذه الميزانية` : `${formatNumber(Math.round(area), locale)} m² avec ce budget`);
        } else {
          reasons.push(locale === 'en' ? `About ${formatNumber(Math.round(area), locale)} m²` : locale === 'ar' ? `حوالي ${formatNumber(Math.round(area), locale)} م²` : `Environ ${formatNumber(Math.round(area), locale)} m²`);
        }
        if (goal === 'invest' && zone.grossYieldPct >= 6) {
          score += 24;
          reasons.push(`${t.goalInvest} · ${formatPercent(zone.grossYieldPct, locale)}`);
        } else if (goal === 'live' && zone.assetClass !== 'land') {
          score += 18;
          reasons.push(locale === 'en' ? 'Residential zone' : locale === 'ar' ? 'منطقة سكنية' : 'Zone résidentielle');
        }
        if (zone.sampleCount > 0 && zone.sampleCount < 20) {
          reasons.push(locale === 'en' ? `Thin sample (${zone.sampleCount})` : locale === 'ar' ? `عينة قصيرة (${zone.sampleCount})` : `Échantillon court (${zone.sampleCount})`);
        }
        return { zone, score, reasons, area };
      })
      .sort((a, b) => b.score - a.score || b.zone.grossYieldPct - a.zone.grossYieldPct)
      .slice(0, 3);
  }, [budget, code, goal, locale, rates, t.goalInvest, zones]);

  const body = zones.length === 0 ? (
    <p className="rounded-[28px] border border-line bg-white p-6 text-sm text-muted">{t.emptyZones}</p>
  ) : (
    <div className="rounded-[32px] border border-line bg-white p-5 shadow-card md:p-8">
      <div className="flex flex-wrap gap-2">
        {(['invest', 'live'] as const).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setGoal(item)}
            className={`min-h-11 rounded-full px-4 text-sm font-semibold ${goal === item ? 'bg-ink text-white' : 'border border-line bg-white'}`}
          >
            {item === 'invest' ? t.goalInvest : t.goalLive}
          </button>
        ))}
      </div>
      <label className="mt-5 block max-w-xl">
        <span className="text-xs font-semibold text-muted">{t.budgetLabel} · {code}</span>
        <input
          type="range"
          min={code === 'AED' ? 400_000 : 800_000}
          max={code === 'AED' ? 8_000_000 : 20_000_000}
          step={code === 'AED' ? 50_000 : 100_000}
          value={budget}
          onChange={(event) => setBudget(Number(event.target.value))}
          className="tivela-range mt-3 w-full"
        />
        <span className="mt-2 block font-display text-3xl font-semibold tracking-tight">
          <AnimatedFigure value={budget} locale={locale} /> {code}
        </span>
      </label>
      <div className="mt-6 grid gap-3 md:grid-cols-3">
        {ranked.map((item, index) => (
          <article key={item.zone.slug} className="rounded-[24px] border border-line bg-[#FAF9F6] p-4">
            <p className="text-xs font-semibold text-cobalt">0{index + 1}</p>
            <h3 className="mt-2 font-semibold">{zoneNameOf(item.zone, locale)}</h3>
            <p className="mt-1 text-sm text-muted">{item.zone.cityLabel[locale]}</p>
            <p className="mt-3 font-display text-5xl font-semibold tracking-tight">
              <AnimatedFigure value={item.score} locale={locale} />
            </p>
            <ul className="mt-3 space-y-1 text-sm text-muted">
              {item.reasons.map((reason) => <li key={reason}>{reason}</li>)}
            </ul>
            <Link href={zonePathOf(item.zone)} className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4">
              {t.openZone}
            </Link>
          </article>
        ))}
      </div>
      <Link href="/match" className="btn-primary mt-6">{t.openMatch}</Link>
    </div>
  );

  if (compact) return body;
  return (
    <ModuleFrame id="match" eyebrow={t.matchEyebrow} title={t.matchTitle} accent={t.matchAccent}>
      {body}
    </ModuleFrame>
  );
}
