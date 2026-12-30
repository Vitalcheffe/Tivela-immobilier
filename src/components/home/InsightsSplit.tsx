'use client';

import { useState } from 'react';
import { useLocale } from 'next-intl';
import { BarChart3, Sparkles, Users } from 'lucide-react';
import { useCurrency } from '@/components/providers/CurrencyProvider';
import { medianInCurrency } from '@/lib/market/compare-currency';
import { formatNumber } from '@/lib/currency';

const STEPS = {
  fr: [
    { n: '01', title: 'Analyse Marché Casa ↔ Dubaï', text: 'Prix au m², liquidité et rendements indicatifs, Maroc et Émirats.' },
    { n: '02', title: 'Insights Prédictifs Smart Estimate', text: 'Une fourchette de valorisation, mise à jour selon le bien et le quartier.' },
    { n: '03', title: 'Matching Vendeurs ↔ Agents', text: 'Le vendeur publie, les agents proposent, le dossier avance dans le workspace.' }
  ],
  en: [
    { n: '01', title: 'Casa ↔ Dubai market analysis', text: 'Price per m², liquidity and indicative yields across Morocco and the UAE.' },
    { n: '02', title: 'Predictive Smart Estimate insights', text: 'A valuation range, updated from the home and the neighborhood.' },
    { n: '03', title: 'Seller ↔ agent matching', text: 'The seller lists, agents pitch, and the file moves through the workspace.' }
  ],
  ar: [
    { n: '01', title: 'تحليل سوق الدار البيضاء ↔ دبي', text: 'سعر المتر والسيولة والعوائد الإرشادية في المغرب والإمارات.' },
    { n: '02', title: 'رؤى التقدير الذكي', text: 'نطاق تقييم يتحدث حسب العقار والحي.' },
    { n: '03', title: 'مطابقة البائعين والوكلاء', text: 'البائع ينشر، الوكلاء يقترحون، والملف يتقدم في المساحة.' }
  ]
};

const ICONS = [BarChart3, Sparkles, Users];

export function InsightsSplit({ zones = [] }: { zones?: { slug: string; name: string; currency: string; medianPricePerSqm: number; grossYieldPct: number }[] }) {
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  const { code, rates } = useCurrency();
  const [active, setActive] = useState(1);
  const [left, setLeft] = useState(zones[0]?.slug ?? '');
  const [right, setRight] = useState(zones[1]?.slug ?? zones[0]?.slug ?? '');
  const steps = STEPS[locale];
  const zoneA = zones.find((zone) => zone.slug === left) ?? zones[0];
  const zoneB = zones.find((zone) => zone.slug === right) ?? zones[1] ?? zones[0];

  return (
    <section className="mx-auto max-w-[1180px] px-4 py-16 md:px-8 md:py-24">
      <div className="mb-5 flex flex-wrap gap-2">
        <span className="pill-mint">{locale === 'ar' ? 'استثمار' : locale === 'en' ? 'Investment' : 'Investissement'}</span>
        <span className="pill-lilac">{locale === 'ar' ? 'حصري' : locale === 'en' ? 'Exclusive' : 'Exclusif'}</span>
      </div>
      <div className="grid items-end gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <h2 className="font-display text-4xl font-semibold tracking-tight md:text-5xl">
          {locale === 'ar' ? (
            <>ذكاء عقاري و<em className="font-editorial">رؤى</em></>
          ) : locale === 'en' ? (
            <>Property intelligence & <em className="font-editorial">insights</em></>
          ) : (
            <>Intelligence immobilière & <em className="font-editorial">insights</em></>
          )}
        </h2>
        <p className="max-w-md text-sm leading-6 text-muted">
          {locale === 'ar'
            ? 'منصة تجمع التحليل والتقدير والمطابقة.'
            : locale === 'en'
              ? 'One platform for analysis, estimates and matching.'
              : 'Une plateforme qui relie analyse, estimation et matching.'}
        </p>
      </div>

      <div className="mt-8 grid overflow-hidden rounded-[32px] bg-white shadow-lift lg:grid-cols-[0.92fr_1.08fr]">
        <div className="space-y-3 p-5 md:p-7">
          {steps.map((step, i) => {
            const on = i === active;
            const Icon = ICONS[i];
            return (
              <button
                key={step.n}
                type="button"
                onClick={() => setActive(i)}
                className={`w-full rounded-[24px] p-5 text-start transition ${on ? 'bg-[#141416] text-white shadow-lift' : 'bg-canvas text-ink hover:bg-white'}`}
              >
                <div className="flex items-center gap-3">
                  <span className={`grid h-9 w-9 place-items-center rounded-full ${on ? 'bg-white/10' : 'bg-white'}`}>
                    <Icon size={16} />
                  </span>
                  <p className={`text-xs font-semibold tracking-[0.16em] ${on ? 'text-white/60' : 'text-muted'}`}>{step.n}</p>
                </div>
                <p className="mt-3 text-lg font-semibold">{step.title}</p>
                <p className={`mt-2 text-sm leading-6 ${on ? 'text-white/70' : 'text-muted'}`}>{step.text}</p>
              </button>
            );
          })}
        </div>

        <div className="relative flex min-h-[320px] items-center justify-center bg-[#FAF9F6] p-6 md:p-10">
          {zoneA && zoneB ? (
            <div className="w-full max-w-[420px] rounded-[28px] border border-[#E7E3DC] bg-white p-6 shadow-lift">
              <div className="grid gap-3 sm:grid-cols-2">
                <select value={zoneA.slug} onChange={(event) => setLeft(event.target.value)} className="input !rounded-full text-sm">
                  {zones.map((zone) => <option key={zone.slug} value={zone.slug}>{zone.name}</option>)}
                </select>
                <select value={zoneB.slug} onChange={(event) => setRight(event.target.value)} className="input !rounded-full text-sm">
                  {zones.map((zone) => <option key={`b-${zone.slug}`} value={zone.slug}>{zone.name}</option>)}
                </select>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3">
                {[zoneA, zoneB].map((zone) => (
                  <div key={zone.slug} className="rounded-[20px] bg-[#FAF9F6] p-4">
                    <p className="text-sm font-semibold">{zone.name}</p>
                    <p className="mt-2 text-lg font-semibold tabular-nums">{formatNumber(Math.round(medianInCurrency({ medianPricePerSqm: zone.medianPricePerSqm, currency: zone.currency === 'AED' ? 'AED' : 'MAD' }, code, rates)), locale)} {code}/m²</p>
                    <p className="mt-1 text-xs text-[#5C5852]">{formatNumber(Math.round(zone.medianPricePerSqm), locale)} {zone.currency}/m²</p>
                    {zone.grossYieldPct > 0 ? <p className="mt-1 text-sm text-[#5C5852]">{formatNumber(zone.grossYieldPct, locale, 1)} %</p> : null}
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
