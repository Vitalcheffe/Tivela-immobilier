'use client';

import { useEffect, useMemo, useState } from 'react';
import { useLocale } from 'next-intl';
import { Link } from '@/i18n/navigation';
import type { ZoneMedian } from '@/lib/data';
import { zoneNameOf, zonePathOf } from '@/lib/data';
import { convert, formatNumber } from '@/lib/currency';
import { useCurrency } from '@/components/providers/CurrencyProvider';
import { writePrefs } from '@/components/layout/prefs';

type Goal = 'live' | 'invest' | 'abroad';
type Horizon = 'short' | 'medium' | 'long';
type Lifestyle = 'city' | 'coast' | 'family';
type Risk = 'low' | 'medium' | 'high';

export function MatchQuiz({ zones }: { zones: ZoneMedian[] }) {
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  const { code, rates } = useCurrency();
  const [step, setStep] = useState(0);
  const [goal, setGoal] = useState<Goal>('invest');
  const [budget, setBudget] = useState(3000000);
  const [horizon, setHorizon] = useState<Horizon>('medium');
  const [lifestyle, setLifestyle] = useState<Lifestyle>('city');
  const [risk, setRisk] = useState<Risk>('medium');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const nextBudget = Number(params.get('budget') || 0);
    if (nextBudget > 0) setBudget(nextBudget);
    const nextGoal = params.get('goal');
    if (nextGoal === 'live' || nextGoal === 'invest' || nextGoal === 'abroad') setGoal(nextGoal);
  }, []);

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
        const localBudget = convert(budget, code, zone.currency, rates);
        const area = zone.medianPricePerSqm > 0 ? localBudget / zone.medianPricePerSqm : 0;
        let score = 0;
        const reasons: string[] = [];
        if (area >= 80) {
          score += 30;
          reasons.push(locale === 'en' ? `About ${Math.round(area)} m² at the zone median` : locale === 'ar' ? `حوالي ${Math.round(area)} م² عند وسيط المنطقة` : `Environ ${Math.round(area)} m² à la médiane de zone`);
        } else if (area >= 45) {
          score += 16;
          reasons.push(locale === 'en' ? `Tight but readable ticket: ${Math.round(area)} m²` : `Ticket serré mais lisible : ${Math.round(area)} m²`);
        }
        if (goal === 'invest' && zone.grossYieldPct >= 6) {
          score += 24;
          reasons.push(locale === 'en' ? `Gross yield ${zone.grossYieldPct.toFixed(1)}%` : `Rendement brut ${zone.grossYieldPct.toFixed(1)} %`);
        }
        if (goal === 'live' && zone.assetClass !== 'land') {
          score += 12;
          reasons.push(locale === 'en' ? 'Residential asset class' : 'Classe d’actif résidentielle');
        }
        if (goal === 'abroad') {
          score += 8;
          reasons.push(locale === 'en' ? 'Readable remotely through the zone guide' : 'Lisible à distance via le guide de zone');
        }
        if (lifestyle === 'coast' && /marina|palm|saadiyat|yas|agadir|tanger|ain-diab|marina/i.test(`${zone.slug} ${zone.city}`)) {
          score += 14;
          reasons.push(locale === 'en' ? 'Coastal or waterfront zone' : 'Zone littorale ou front de mer');
        }
        if (lifestyle === 'city' && /casablanca|dubai|rabat|abu-dhabi|downtown|maarif|gauthier/i.test(`${zone.city} ${zone.slug}`)) {
          score += 12;
          reasons.push(locale === 'en' ? 'Urban core' : 'Cœur urbain');
        }
        if (risk === 'low' && zone.confidence === 'high' && zone.sampleCount >= 80) {
          score += 16;
          reasons.push(locale === 'en' ? `High confidence, sample ${zone.sampleCount}` : `Confiance élevée, échantillon ${zone.sampleCount}`);
        }
        if (risk === 'high' && zone.yoyDeltaPct > 6) {
          score += 12;
          reasons.push(locale === 'en' ? `Published year-on-year ${zone.yoyDeltaPct.toFixed(1)}%` : `Variation annuelle publiée ${zone.yoyDeltaPct.toFixed(1)} %`);
        }
        if (horizon === 'long' && zone.sampleCount >= 40) score += 6;
        if (horizon === 'short' && zone.grossYieldPct >= 6.5) score += 8;
        if (zone.sampleCount < 20) {
          score -= 8;
          reasons.push(locale === 'en' ? 'Thin sample, treat as indicative' : 'Échantillon court, lecture indicative');
        }
        return { zone, score, reasons: reasons.slice(0, 3), area: Math.round(area) };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 6);
  }, [zones, budget, code, rates, goal, lifestyle, risk, horizon, locale]);

  const labels = {
    fr: ['Objectif', 'Budget', 'Horizon', 'Mode de vie', 'Risque'],
    en: ['Goal', 'Budget', 'Horizon', 'Lifestyle', 'Risk'],
    ar: ['الهدف', 'الميزانية', 'الأفق', 'نمط الحياة', 'المخاطر']
  }[locale];

  function finish() {
    writePrefs({
      budget,
      currency: code,
      intent: goal === 'invest' ? 'invest' : 'buy',
      hub: 'compare'
    });
    setStep(5);
  }

  return (
    <div className="mx-auto max-w-[980px] px-4 py-10 md:px-8">
      <h1 className="font-display text-4xl font-medium tracking-tight md:text-5xl">
        {locale === 'en' ? <>Find the zone that <em className="font-editorial">fits</em></> : locale === 'ar' ? <>اعثر على المنطقة <em className="font-editorial">المناسبة</em></> : <>Trouver la zone qui <em className="font-editorial">correspond</em></>}
      </h1>

      {step < 5 ? (
        <div className="mt-8 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-[28px] bg-white p-6 shadow-lift">
          <div className="h-1.5 overflow-hidden rounded-full bg-[#E7E3DC]"><div className="h-full bg-[#111111]" style={{ width: `${((step + 1) / 5) * 100}%` }} /></div>
          <p className="mt-3 text-xs font-semibold uppercase tracking-[0.16em] text-cobalt">{step + 1} / 5 · {labels[step]}</p>
          {step === 0 ? (
            <div className="mt-4 grid gap-2">
              {([
                ['live', locale === 'en' ? 'Live there' : locale === 'ar' ? 'للسكن' : 'Y habiter'],
                ['invest', locale === 'en' ? 'Invest' : locale === 'ar' ? 'للاستثمار' : 'Investir'],
                ['abroad', locale === 'en' ? 'Buy from abroad' : locale === 'ar' ? 'الشراء من الخارج' : 'Acheter depuis l’étranger']
              ] as const).map(([id, label]) => (
                <button key={id} type="button" onClick={() => setGoal(id)} className={`rounded-2xl px-4 py-3 text-start text-sm font-semibold ${goal === id ? 'bg-ink text-white' : 'bg-canvas'}`}>{label}</button>
              ))}
            </div>
          ) : null}
          {step === 1 ? (
            <label className="mt-4 block">
              <span className="field-label">{code}</span>
              <input type="range" min={500000} max={20000000} step={100000} value={budget} onChange={(e) => setBudget(Number(e.target.value))} className="w-full accent-cobalt" />
              <span className="mt-2 block text-3xl font-semibold tabular-nums">{formatNumber(budget, locale)} {code}</span>
              <span className="mt-1 block text-xs text-muted">{locale === 'en' ? 'Uses the active currency.' : locale === 'ar' ? 'يستخدم العملة النشطة.' : 'Utilise la devise active.'}</span>
            </label>
          ) : null}
          {step === 2 ? (
            <div className="mt-4 grid gap-2">
              {([
                ['short', locale === 'en' ? 'Under 3 years' : locale === 'ar' ? 'أقل من 3 سنوات' : 'Moins de 3 ans'],
                ['medium', locale === 'en' ? '3 to 7 years' : locale === 'ar' ? 'من 3 إلى 7 سنوات' : '3 à 7 ans'],
                ['long', locale === 'en' ? 'More than 7 years' : locale === 'ar' ? 'أكثر من 7 سنوات' : 'Plus de 7 ans']
              ] as const).map(([id, label]) => (
                <button key={id} type="button" onClick={() => setHorizon(id)} className={`rounded-2xl px-4 py-3 text-start text-sm font-semibold ${horizon === id ? 'bg-ink text-white' : 'bg-canvas'}`}>{label}</button>
              ))}
            </div>
          ) : null}
          {step === 3 ? (
            <div className="mt-4 grid gap-2">
              {([
                ['city', locale === 'en' ? 'City life' : locale === 'ar' ? 'حياة المدينة' : 'Vie urbaine'],
                ['coast', locale === 'en' ? 'Coast or marina' : locale === 'ar' ? 'ساحل أو مارينا' : 'Littoral ou marina']
              ] as const).map(([id, label]) => (
                <button key={id} type="button" onClick={() => setLifestyle(id)} className={`rounded-2xl px-4 py-3 text-start text-sm font-semibold ${lifestyle === id ? 'bg-ink text-white' : 'bg-canvas'}`}>{label}</button>
              ))}
            </div>
          ) : null}
          {step === 4 ? (
            <div className="mt-4 grid gap-2">
              {([
                ['low', locale === 'en' ? 'Prefer deep samples' : locale === 'ar' ? 'تفضيل العيّنات الأوسع' : 'Préférer les échantillons profonds'],
                ['medium', locale === 'en' ? 'Balance yield and sample' : locale === 'ar' ? 'موازنة العائد والعيّنة' : 'Équilibrer rendement et échantillon'],
                ['high', locale === 'en' ? 'Accept thinner, faster zones' : locale === 'ar' ? 'قبول مناطق بعيّنة أضيق' : 'Accepter des zones plus fines']
              ] as const).map(([id, label]) => (
                <button key={id} type="button" onClick={() => setRisk(id)} className={`rounded-2xl px-4 py-3 text-start text-sm font-semibold ${risk === id ? 'bg-ink text-white' : 'bg-canvas'}`}>{label}</button>
              ))}
            </div>
          ) : null}
          <div className="mt-6 flex gap-3">
            {step > 0 ? <button type="button" className="btn-secondary" onClick={() => setStep((s) => s - 1)}>{locale === 'en' ? 'Back' : locale === 'ar' ? 'رجوع' : 'Retour'}</button> : null}
            <button type="button" className="btn-primary" onClick={() => (step === 4 ? finish() : setStep((s) => s + 1))}>
              {step === 4 ? (locale === 'en' ? 'See matches' : locale === 'ar' ? 'عرض النتائج' : 'Voir les correspondances') : locale === 'en' ? 'Continue' : locale === 'ar' ? 'متابعة' : 'Continuer'}
            </button>
          </div>
        </div>
        <aside className="rounded-[28px] border border-[#E7E3DC] bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5C5852]">{locale === 'en' ? 'Live preview' : locale === 'ar' ? 'معاينة مباشرة' : 'Aperçu en direct'}</p>
          <ul className="mt-3 space-y-2">
            {ranked.slice(0, 3).map((item) => (
              <li key={item.zone.slug} className="text-sm">
                <span className="font-semibold">{zoneNameOf(item.zone, locale)}</span>
                <span className="text-[#5C5852]"> · {item.reasons[0] ?? `${item.score}`}</span>
              </li>
            ))}
          </ul>
        </aside>
        </div>
      ) : (
        <div className="mt-8 space-y-3">
          {ranked.map((item, index) => (
            <article key={item.zone.slug} className="rounded-[24px] bg-white p-5 shadow-card">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-cobalt">#{index + 1} · {item.zone.cityLabel[locale]}</p>
                  <h2 className="mt-1 text-xl font-semibold">{zoneNameOf(item.zone, locale)}</h2>
                </div>
                <p className="text-2xl font-semibold tabular-nums">{item.score}</p>
              </div>
              <ul className="mt-3 space-y-1 text-sm text-muted">
                {item.reasons.map((reason) => <li key={reason}>{reason}</li>)}
                <li>{locale === 'en' ? 'Score uses median, yield, sample and published year-on-year only.' : locale === 'ar' ? 'تعتمد النتيجة على الوسيط والعائد والعيّنة والتغير السنوي المنشور فقط.' : 'Le score utilise seulement la médiane, le rendement, l’échantillon et la variation annuelle publiée.'}</li>
              </ul>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link href={zonePathOf(item.zone)} className="btn-primary">{locale === 'en' ? 'Zone guide' : locale === 'ar' ? 'دليل المنطقة' : 'Guide zone'}</Link>
                <Link href={`/carte?hub=${item.zone.country}&zone=${item.zone.slug}&budget=${budget}&currency=${code}`} className="btn-secondary">{locale === 'en' ? 'Map' : locale === 'ar' ? 'الخريطة' : 'Carte'}</Link>
                <Link href={`/simulateur?tab=cout&zone=${item.zone.slug}&budget=${budget}&currency=${code}`} className="btn-secondary">{locale === 'en' ? 'True cost' : locale === 'ar' ? 'التكلفة الكاملة' : 'Coût réel'}</Link>
                <Link href={`/marche/comparer?a=${item.zone.slug}`} className="btn-secondary">{locale === 'en' ? 'Compare' : locale === 'ar' ? 'قارن' : 'Comparer'}</Link>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    const current = JSON.parse(window.localStorage.getItem('tivela:prefs') || '{}') as { shortlist?: string[] };
                    const shortlist = Array.from(new Set([...(current.shortlist ?? []), item.zone.slug]));
                    writePrefs({ shortlist });
                  }}
                >
                  {locale === 'en' ? 'Shortlist' : 'Shortlist'}
                </button>
              </div>
            </article>
          ))}
          {ranked.length === 0 ? (
            <p className="rounded-[24px] border border-[#E7E3DC] bg-white p-6 text-sm text-[#5C5852]">
              {locale === 'en' ? 'No market zone is published yet.' : locale === 'ar' ? 'لا منطقة سوق منشورة بعد.' : 'Aucune zone de marché n’est encore publiée.'}
            </p>
          ) : null}
          <button type="button" className="btn-secondary" onClick={() => setStep(0)}>{locale === 'en' ? 'Restart' : locale === 'ar' ? 'إعادة' : 'Recommencer'}</button>
        </div>
      )}
    </div>
  );
}
