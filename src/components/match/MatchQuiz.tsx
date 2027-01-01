'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocale } from 'next-intl';
import { Building2, Compass, Home, Landmark, Palmtree, Shield, Timer, TrendingUp, Wallet } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import type { ZoneMedian } from '@/lib/data';
import { zoneNameOf, zonePathOf } from '@/lib/market/zone-label';
import { convert, formatNumber, formatPercent } from '@/lib/currency';
import { areaForBudget, medianInCurrency } from '@/lib/market/compare-currency';
import { useCurrency } from '@/components/providers/CurrencyProvider';
import { readPrefs, writePrefs } from '@/components/layout/prefs';
import type { CurrencyCode } from '@/lib/types';

type Goal = 'live' | 'invest' | 'abroad';
type Horizon = 'short' | 'medium' | 'long';
type Lifestyle = 'city' | 'coast' | 'family';
type Risk = 'low' | 'medium' | 'high';
type Locale = 'fr' | 'en' | 'ar';

const SLIDER: Record<CurrencyCode, { min: number; max: number; step: number; start: number }> = {
  MAD: { min: 800_000, max: 20_000_000, step: 100_000, start: 3_000_000 },
  AED: { min: 400_000, max: 8_000_000, step: 50_000, start: 1_200_000 },
  EUR: { min: 80_000, max: 2_000_000, step: 10_000, start: 280_000 },
  USD: { min: 80_000, max: 2_200_000, step: 10_000, start: 300_000 }
};

function pct(value: number, locale: Locale) {
  return formatPercent(value, locale);
}

export function MatchQuiz({ zones }: { zones: ZoneMedian[] }) {
  const locale = useLocale() as Locale;
  const { code, rates } = useCurrency();
  const [step, setStep] = useState(0);
  const [goal, setGoal] = useState<Goal>('invest');
  const [budget, setBudget] = useState(SLIDER.MAD.start);
  const [horizon, setHorizon] = useState<Horizon>('medium');
  const [lifestyle, setLifestyle] = useState<Lifestyle>('city');
  const [risk, setRisk] = useState<Risk>('medium');
  const previousCode = useRef(code);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const nextBudget = Number(params.get('budget') || 0);
    if (nextBudget > 0) setBudget(nextBudget);
    const nextGoal = params.get('goal');
    if (nextGoal === 'live' || nextGoal === 'invest' || nextGoal === 'abroad') setGoal(nextGoal);
    const nextHorizon = params.get('horizon');
    if (nextHorizon === 'short' || nextHorizon === 'medium' || nextHorizon === 'long') setHorizon(nextHorizon);
    const nextLifestyle = params.get('lifestyle');
    if (nextLifestyle === 'city' || nextLifestyle === 'coast' || nextLifestyle === 'family') setLifestyle(nextLifestyle);
    const nextRisk = params.get('risk');
    if (nextRisk === 'low' || nextRisk === 'medium' || nextRisk === 'high') setRisk(nextRisk);
  }, []);

  useEffect(() => {
    if (previousCode.current === code) return;
    setBudget((current) => Math.round(convert(current, previousCode.current, code, rates)));
    previousCode.current = code;
  }, [code, rates]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    params.set('budget', String(budget));
    params.set('currency', code);
    params.set('goal', goal);
    params.set('horizon', horizon);
    params.set('lifestyle', lifestyle);
    params.set('risk', risk);
    window.history.replaceState(null, '', `${window.location.pathname}?${params.toString()}`);
  }, [budget, code, goal, horizon, lifestyle, risk]);

  const ranked = useMemo(() => {
    return zones
      .map((zone) => {
        const area = areaForBudget(budget, code, zone, rates);
        const price = medianInCurrency(zone, code, rates);
        let score = 0;
        const reasons: { label: string; points: number }[] = [];
        if (area >= 70 && area <= 150) {
          score += 24;
          reasons.push({ points: 24, label: locale === 'en' ? `About ${formatNumber(Math.round(area), locale)} m², a usable home size` : locale === 'ar' ? `حوالي ${formatNumber(Math.round(area), locale)} م²، مساحة سكن مناسبة` : `Environ ${formatNumber(Math.round(area), locale)} m², une surface habitable` });
        } else if (area > 150 && area <= 240) {
          score += 14;
          reasons.push({ points: 14, label: locale === 'en' ? `About ${formatNumber(Math.round(area), locale)} m² at the zone median` : locale === 'ar' ? `حوالي ${formatNumber(Math.round(area), locale)} م² عند وسيط المنطقة` : `Environ ${formatNumber(Math.round(area), locale)} m² à la médiane de zone` });
        } else if (area > 240) {
          score += 8;
          reasons.push({ points: 8, label: locale === 'en' ? `About ${formatNumber(Math.round(area), locale)} m², well above a typical home` : locale === 'ar' ? `حوالي ${formatNumber(Math.round(area), locale)} م²، فوق مساحة السكن المعتادة` : `Environ ${formatNumber(Math.round(area), locale)} m², au-delà d’un logement courant` });
        } else if (area >= 45) {
          score += 12;
          reasons.push({ points: 12, label: locale === 'en' ? `About ${formatNumber(Math.round(area), locale)} m² with this budget` : locale === 'ar' ? `حوالي ${formatNumber(Math.round(area), locale)} م² بهذه الميزانية` : `Environ ${formatNumber(Math.round(area), locale)} m² avec ce budget` });
        } else if (area >= 35) {
          score += 6;
          reasons.push({ points: 6, label: locale === 'en' ? `${formatNumber(Math.round(area), locale)} m², a compact surface` : locale === 'ar' ? `${formatNumber(Math.round(area), locale)} م²، مساحة مدمجة` : `${formatNumber(Math.round(area), locale)} m², une surface compacte` });
        } else {
          reasons.push({ points: 0, label: locale === 'en' ? `This budget buys about ${formatNumber(Math.round(area), locale)} m²` : locale === 'ar' ? `تشتري هذه الميزانية حوالي ${formatNumber(Math.round(area), locale)} م²` : `Ce budget achète environ ${formatNumber(Math.round(area), locale)} m²` });
        }
        if (goal === 'invest' && zone.grossYieldPct >= 6) {
          score += 22;
          reasons.push({ points: 22, label: locale === 'en' ? `Gross yield ${pct(zone.grossYieldPct, locale)}` : locale === 'ar' ? `عائد إجمالي ${pct(zone.grossYieldPct, locale)}` : `Rendement brut ${pct(zone.grossYieldPct, locale)}` });
        } else if (goal === 'invest' && zone.grossYieldPct > 0) {
          score += 8;
          reasons.push({ points: 8, label: locale === 'en' ? `Gross yield ${pct(zone.grossYieldPct, locale)}` : locale === 'ar' ? `عائد إجمالي ${pct(zone.grossYieldPct, locale)}` : `Rendement brut ${pct(zone.grossYieldPct, locale)}` });
        }
        if (goal === 'live' && zone.assetClass !== 'land') {
          score += 12;
          reasons.push({ points: 12, label: locale === 'en' ? 'Residential zone' : locale === 'ar' ? 'منطقة سكنية' : 'Zone résidentielle' });
        }
        if (goal === 'abroad') {
          score += 8;
          reasons.push({ points: 8, label: locale === 'en' ? 'Readable from the published zone figures' : locale === 'ar' ? 'يمكن قراءتها من أرقام المنطقة المنشورة' : 'Lisible à partir des chiffres de zone publiés' });
        }
        if (lifestyle === 'city' && (zone.assetClass === 'apartment' || zone.assetClass === 'mixed')) {
          score += 12;
          reasons.push({ points: 12, label: locale === 'en' ? 'Apartment or mixed zone' : locale === 'ar' ? 'منطقة شقق أو مختلطة' : 'Zone d’appartements ou mixte' });
        }
        if (lifestyle === 'family' && zone.assetClass === 'villa') {
          score += 12;
          reasons.push({ points: 12, label: locale === 'en' ? 'Villa zone' : locale === 'ar' ? 'منطقة فلل' : 'Zone de villas' });
        }
        if (risk === 'low' && Math.abs(zone.yoyDeltaPct) <= 3) {
          score += 12;
          reasons.push({ points: 12, label: locale === 'en' ? `Published year-on-year ${pct(zone.yoyDeltaPct, locale)}` : locale === 'ar' ? `التغير السنوي المنشور ${pct(zone.yoyDeltaPct, locale)}` : `Variation annuelle publiée ${pct(zone.yoyDeltaPct, locale)}` });
        }
        if (risk === 'high' && zone.yoyDeltaPct > 4) {
          score += 12;
          reasons.push({ points: 12, label: locale === 'en' ? `Published year-on-year ${pct(zone.yoyDeltaPct, locale)}` : locale === 'ar' ? `التغير السنوي المنشور ${pct(zone.yoyDeltaPct, locale)}` : `Variation annuelle publiée ${pct(zone.yoyDeltaPct, locale)}` });
        }
        if (horizon === 'short' && zone.grossYieldPct >= 6.5) {
          score += 8;
          reasons.push({ points: 8, label: locale === 'en' ? 'Yield supports a shorter hold' : locale === 'ar' ? 'العائد يدعم احتفاظاً أقصر' : 'Le rendement soutient une détention plus courte' });
        }
        if (horizon === 'long' && zone.grossYieldPct > 0 && zone.grossYieldPct < 5.5) {
          score += 6;
          reasons.push({ points: 6, label: locale === 'en' ? 'Lower published yield, longer hold' : locale === 'ar' ? 'عائد منشور أقل، احتفاظ أطول' : 'Rendement publié plus bas, détention plus longue' });
        }
        if (zone.sampleCount > 0 && zone.sampleCount < 20) {
          reasons.push({ points: 0, label: locale === 'en' ? `Thin sample (${formatNumber(zone.sampleCount, locale)}), treat as indicative` : locale === 'ar' ? `عيّنة قصيرة (${formatNumber(zone.sampleCount, locale)})، قراءة استرشادية` : `Échantillon court (${formatNumber(zone.sampleCount, locale)}), lecture indicative` });
        }
        const maxScore =
          24 +
          (goal === 'invest' ? 22 : goal === 'live' ? 12 : 8) +
          (lifestyle === 'coast' ? 0 : 12) +
          (risk === 'medium' ? 0 : 12) +
          (horizon === 'medium' ? 0 : horizon === 'short' ? 8 : 6);
        const match = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;
        return { zone, score, match, reasons, area: Math.round(area), price };
      })
      .sort((a, b) => b.match - a.match || b.zone.grossYieldPct - a.zone.grossYieldPct || a.price - b.price || a.zone.slug.localeCompare(b.zone.slug))
      .slice(0, 6);
  }, [zones, budget, code, rates, goal, lifestyle, risk, horizon, locale]);

  const labels = {
    fr: ['Objectif', 'Budget', 'Horizon', 'Mode de vie', 'Risque'],
    en: ['Goal', 'Budget', 'Horizon', 'Lifestyle', 'Risk'],
    ar: ['الهدف', 'الميزانية', 'الأفق', 'نمط الحياة', 'المخاطر']
  }[locale];

  const slider = SLIDER[code];

  function finish() {
    const current = readPrefs();
    const slugs = ranked.map((item) => item.zone.slug);
    writePrefs({
      budget,
      currency: code,
      intent: goal === 'invest' ? 'invest' : 'buy',
      hub: 'compare',
      shortlist: [...new Set([...current.shortlist, ...slugs])]
    });
    setStep(5);
  }

  const goals = [
    ['live', Home, locale === 'en' ? 'Live there' : locale === 'ar' ? 'للسكن' : 'Y habiter', locale === 'en' ? 'A home to occupy' : locale === 'ar' ? 'مسكن للإقامة' : 'Un logement à occuper'],
    ['invest', TrendingUp, locale === 'en' ? 'Invest' : locale === 'ar' ? 'للاستثمار' : 'Investir', locale === 'en' ? 'Yield comes first' : locale === 'ar' ? 'العائد أولاً' : 'Le rendement d’abord'],
    ['abroad', Compass, locale === 'en' ? 'Buy from abroad' : locale === 'ar' ? 'الشراء من الخارج' : 'Acheter depuis l’étranger', locale === 'en' ? 'Decide from published figures' : locale === 'ar' ? 'القرار من الأرقام المنشورة' : 'Décider à partir des chiffres publiés']
  ] as const;

  return (
    <div className="mx-auto max-w-[1180px] px-4 py-10 md:px-8 md:py-14">
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C5852]">Match</p>
      <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight md:text-5xl">
        {locale === 'en' ? <>Find the zone that <em className="font-editorial text-cobalt">fits</em></> : locale === 'ar' ? <>اعثر على المنطقة <em className="font-editorial text-cobalt">المناسبة</em></> : <>Trouver la zone qui <em className="font-editorial text-cobalt">correspond</em></>}
      </h1>

      {step < 5 ? (
        <div className="mt-8 grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="rounded-[28px] border border-white/70 bg-white/80 p-6 shadow-lift backdrop-blur md:p-8">
            <div className="h-1.5 overflow-hidden rounded-full bg-[#E7E3DC]"><div className="h-full bg-[#1d6fd8] transition-[width] duration-500" style={{ width: `${((step + 1) / 5) * 100}%` }} /></div>
            <p className="mt-3 text-xs font-semibold uppercase tracking-[0.16em] text-cobalt">{step + 1} / 5 · {labels[step]}</p>

            {step === 0 ? (
              <div className="mt-5 grid gap-3">
                {goals.map(([id, Icon, title, text]) => (
                  <button key={id} type="button" onClick={() => setGoal(id)} className={`flex items-start gap-3 rounded-[22px] px-4 py-4 text-start transition ${goal === id ? 'bg-[#111111] text-white' : 'bg-[#FAF9F6]'}`}>
                    <Icon size={18} className="mt-0.5 shrink-0" />
                    <span>
                      <span className="block text-sm font-semibold">{title}</span>
                      <span className={`mt-1 block text-xs ${goal === id ? 'text-white/70' : 'text-[#5C5852]'}`}>{text}</span>
                    </span>
                  </button>
                ))}
              </div>
            ) : null}

            {step === 1 ? (
              <label className="mt-5 block">
                <span className="flex items-center gap-2 text-sm text-[#5C5852]"><Wallet size={16} /> {code}</span>
                <input
                  type="range"
                  min={slider.min}
                  max={slider.max}
                  step={slider.step}
                  value={Math.min(slider.max, Math.max(slider.min, budget))}
                  onChange={(event) => setBudget(Number(event.target.value))}
                  className="mt-4 w-full accent-[#1d6fd8]"
                />
                <span className="mt-3 block font-display text-4xl font-semibold tabular-nums">{formatNumber(budget, locale)} {code}</span>
                <span className="mt-2 block text-xs text-[#5C5852]">{locale === 'en' ? 'The slider follows the currency in the header.' : locale === 'ar' ? 'يتبع المنزلق العملة في الترويسة.' : 'Le curseur suit la devise de l’en-tête.'}</span>
              </label>
            ) : null}

            {step === 2 ? (
              <div className="mt-5 grid gap-3">
                {([
                  ['short', Timer, locale === 'en' ? 'Under 3 years' : locale === 'ar' ? 'أقل من 3 سنوات' : 'Moins de 3 ans'],
                  ['medium', Timer, locale === 'en' ? '3 to 7 years' : locale === 'ar' ? 'من 3 إلى 7 سنوات' : '3 à 7 ans'],
                  ['long', Timer, locale === 'en' ? 'More than 7 years' : locale === 'ar' ? 'أكثر من 7 سنوات' : 'Plus de 7 ans']
                ] as const).map(([id, Icon, label]) => (
                  <button key={id} type="button" onClick={() => setHorizon(id)} className={`flex items-center gap-3 rounded-[22px] px-4 py-4 text-start text-sm font-semibold ${horizon === id ? 'bg-[#111111] text-white' : 'bg-[#FAF9F6]'}`}>
                    <Icon size={18} /> {label}
                  </button>
                ))}
              </div>
            ) : null}

            {step === 3 ? (
              <div className="mt-5 grid gap-3">
                {([
                  ['city', Building2, locale === 'en' ? 'City life' : locale === 'ar' ? 'حياة المدينة' : 'Vie urbaine'],
                  ['coast', Palmtree, locale === 'en' ? 'Coast or marina' : locale === 'ar' ? 'ساحل أو مارينا' : 'Littoral ou marina'],
                  ['family', Home, locale === 'en' ? 'Quieter residential' : locale === 'ar' ? 'سكن أكثر هدوءاً' : 'Résidentiel plus calme']
                ] as const).map(([id, Icon, label]) => (
                  <button key={id} type="button" onClick={() => setLifestyle(id)} className={`flex items-center gap-3 rounded-[22px] px-4 py-4 text-start text-sm font-semibold ${lifestyle === id ? 'bg-[#111111] text-white' : 'bg-[#FAF9F6]'}`}>
                    <Icon size={18} /> {label}
                  </button>
                ))}
              </div>
            ) : null}

            {step === 4 ? (
              <div className="mt-5 grid gap-3">
                {([
                  ['low', Shield, locale === 'en' ? 'Prefer steadier published moves' : locale === 'ar' ? 'تفضيل تغيرات منشورة أكثر ثباتاً' : 'Préférer des variations publiées plus stables'],
                  ['medium', Landmark, locale === 'en' ? 'Balance yield and price movement' : locale === 'ar' ? 'موازنة العائد وحركة السعر' : 'Équilibrer rendement et mouvement de prix'],
                  ['high', TrendingUp, locale === 'en' ? 'Accept a stronger published rise' : locale === 'ar' ? 'قبول ارتفاع منشور أقوى' : 'Accepter une hausse publiée plus forte']
                ] as const).map(([id, Icon, label]) => (
                  <button key={id} type="button" onClick={() => setRisk(id)} className={`flex items-center gap-3 rounded-[22px] px-4 py-4 text-start text-sm font-semibold ${risk === id ? 'bg-[#111111] text-white' : 'bg-[#FAF9F6]'}`}>
                    <Icon size={18} /> {label}
                  </button>
                ))}
              </div>
            ) : null}

            <div className="mt-6 flex gap-3">
              {step > 0 ? <button type="button" className="btn-secondary" onClick={() => setStep((current) => current - 1)}>{locale === 'en' ? 'Back' : locale === 'ar' ? 'رجوع' : 'Retour'}</button> : null}
              <button type="button" className="btn-primary" onClick={() => (step === 4 ? finish() : setStep((current) => current + 1))}>
                {step === 4 ? (locale === 'en' ? 'See matches' : locale === 'ar' ? 'عرض النتائج' : 'Voir les correspondances') : locale === 'en' ? 'Continue' : locale === 'ar' ? 'متابعة' : 'Continuer'}
              </button>
            </div>
          </div>

          <aside className="rounded-[28px] border border-[#E7E3DC] bg-white p-5 shadow-card">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5C5852]">{locale === 'en' ? 'Live preview' : locale === 'ar' ? 'معاينة مباشرة' : 'Aperçu en direct'}</p>
            <div className="mt-4 space-y-3">
              {ranked.slice(0, 3).map((item, index) => (
                <article key={item.zone.slug} className="rounded-[22px] bg-[#FAF9F6] p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-[#5C5852]">#{index + 1} · {item.zone.cityLabel[locale]}</p>
                      <h2 className="mt-1 font-semibold">{zoneNameOf(item.zone, locale)}</h2>
                    </div>
                    <p className="text-xl font-semibold tabular-nums">{formatNumber(item.match, locale)}/100</p>
                  </div>
                  <dl className="mt-3 grid grid-cols-3 gap-2 text-xs">
                    <div><dt className="text-[#5C5852]">{locale === 'en' ? 'Yield' : locale === 'ar' ? 'العائد' : 'Rendement'}</dt><dd className="mt-1 font-semibold tabular-nums">{item.zone.grossYieldPct > 0 ? pct(item.zone.grossYieldPct, locale) : '—'}</dd></div>
                    <div><dt className="text-[#5C5852]">{code}/m²</dt><dd className="mt-1 font-semibold tabular-nums">{formatNumber(Math.round(item.price), locale)}</dd></div>
                    <div><dt className="text-[#5C5852]">m²</dt><dd className="mt-1 font-semibold tabular-nums">{formatNumber(item.area, locale)}</dd></div>
                  </dl>
                </article>
              ))}
              {ranked.length === 0 ? <p className="text-sm text-[#5C5852]">{locale === 'en' ? 'No market zone is published yet.' : locale === 'ar' ? 'لا منطقة سوق منشورة بعد.' : 'Aucune zone de marché n’est encore publiée.'}</p> : null}
            </div>
          </aside>
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {ranked.map((item, index) => (
            <article key={item.zone.slug} className="rounded-[28px] border border-[#E7E3DC] bg-white p-5 shadow-card md:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-cobalt">#{index + 1} · {item.zone.cityLabel[locale]}</p>
                  <h2 className="mt-1 font-display text-2xl font-semibold">{zoneNameOf(item.zone, locale)}</h2>
                </div>
                <p className="font-display text-3xl font-semibold tabular-nums">{formatNumber(item.match, locale)}<span className="text-lg text-[#5C5852]">/100</span></p>
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-3 text-sm md:grid-cols-4">
                <div className="rounded-[18px] bg-[#FAF9F6] p-3"><dt className="text-xs text-[#5C5852]">{locale === 'en' ? 'Gross yield' : locale === 'ar' ? 'العائد الإجمالي' : 'Rendement brut'}</dt><dd className="mt-1 font-semibold tabular-nums">{item.zone.grossYieldPct > 0 ? pct(item.zone.grossYieldPct, locale) : '—'}</dd></div>
                <div className="rounded-[18px] bg-[#FAF9F6] p-3"><dt className="text-xs text-[#5C5852]">{code}/m²</dt><dd className="mt-1 font-semibold tabular-nums">{formatNumber(Math.round(item.price), locale)}</dd></div>
                {item.zone.currency !== code ? (
                  <div className="rounded-[18px] bg-[#FAF9F6] p-3"><dt className="text-xs text-[#5C5852]">{item.zone.currency}/m²</dt><dd className="mt-1 font-semibold tabular-nums">{formatNumber(Math.round(item.zone.medianPricePerSqm), locale)}</dd></div>
                ) : null}
                <div className="rounded-[18px] bg-[#FAF9F6] p-3"><dt className="text-xs text-[#5C5852]">m²</dt><dd className="mt-1 font-semibold tabular-nums">{formatNumber(item.area, locale)}</dd></div>
              </dl>
              <ul className="mt-4 space-y-2 text-sm">
                {item.reasons.map((reason) => (
                  <li key={reason.label} className="flex items-start justify-between gap-3">
                    <span className="text-[#5C5852]">{reason.label}</span>
                    <span className="shrink-0 font-semibold tabular-nums">{reason.points > 0 ? `+${reason.points}` : '—'}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link href={zonePathOf(item.zone)} className="btn-primary">{locale === 'en' ? 'Zone guide' : locale === 'ar' ? 'دليل المنطقة' : 'Guide zone'}</Link>
                <Link href={`/carte?hub=${item.zone.country}&zone=${item.zone.slug}&budget=${budget}&currency=${code}`} className="btn-secondary">{locale === 'en' ? 'Map' : locale === 'ar' ? 'الخريطة' : 'Carte'}</Link>
                <Link href={`/simulateur?tab=cout&zone=${item.zone.slug}&budget=${budget}&currency=${code}`} className="btn-secondary">{locale === 'en' ? 'True cost' : locale === 'ar' ? 'التكلفة الكاملة' : 'Coût réel'}</Link>
                <Link href={`/marche/comparer?a=${item.zone.slug}`} className="btn-secondary">{locale === 'en' ? 'Compare' : locale === 'ar' ? 'قارن' : 'Comparer'}</Link>
              </div>
            </article>
          ))}
          <div className="flex flex-wrap gap-3">
            <button type="button" className="btn-primary" onClick={() => setStep(0)}>{locale === 'en' ? 'Edit answers' : locale === 'ar' ? 'تعديل الإجابات' : 'Modifier les réponses'}</button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                setGoal('invest');
                setBudget(SLIDER[code].start);
                setHorizon('medium');
                setLifestyle('city');
                setRisk('medium');
                setStep(0);
              }}
            >
              {locale === 'en' ? 'Restart' : locale === 'ar' ? 'إعادة' : 'Recommencer'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
