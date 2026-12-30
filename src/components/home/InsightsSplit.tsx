'use client';

import { useMemo, useState } from 'react';
import { useLocale } from 'next-intl';
import { motion } from 'framer-motion';
import { BarChart3, Sparkles, Users } from 'lucide-react';
import { useCurrency } from '@/components/providers/CurrencyProvider';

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

const SERIES = [
  { bars: [62, 84, 54, 108, 74, 92, 68], line: [58, 66, 62, 78, 74, 86, 80], delta: '+6.2%', amount: 81240 },
  { bars: [54, 72, 82, 124, 90, 78, 68], line: [60, 70, 78, 94, 88, 82, 80], delta: '+18.4%', amount: 96437 },
  { bars: [74, 66, 90, 104, 98, 116, 108], line: [64, 68, 76, 84, 90, 100, 106], delta: '+11.1%', amount: 108920 }
];

const ICONS = [BarChart3, Sparkles, Users];

const DAYS = {
  fr: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
  en: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  ar: ['إثن', 'ثلا', 'أرب', 'خمي', 'جمع', 'سبت', 'أحد']
};

export function InsightsSplit() {
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  const { fmt } = useCurrency();
  const [active, setActive] = useState(1);
  const steps = STEPS[locale];
  const series = SERIES[active];
  const revenue = useMemo(() => fmt(series.amount, 'AED', { compact: false }), [fmt, series.amount]);

  const linePoints = series.line.map((v, i) => `${28 + i * 42},${148 - v * 0.85}`).join(' ');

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
            ? 'منصة تجمع التحليل والتقدير والمطابقة — مؤشرات تجريبية غير تعاقدية.'
            : locale === 'en'
              ? 'One platform for analysis, estimates and matching — demo indicators, not contractual.'
              : 'Une plateforme qui relie analyse, estimation et matching — indicateurs de démonstration, non contractuels.'}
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

        <div className="relative flex min-h-[460px] items-center justify-center bg-[linear-gradient(160deg,#dbeafe_0%,#f3e8ff_48%,#fce7f3_100%)] p-6 md:p-10">
          <motion.div
            key={active}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="w-full max-w-[380px] rounded-[28px] bg-white p-6 shadow-lift"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted">{locale === 'en' ? 'Revenue' : locale === 'ar' ? 'الإيراد' : 'Revenus'}</p>
                <p className="mt-1 text-3xl font-semibold tabular-nums md:text-4xl">{revenue}</p>
              </div>
              <span className="rounded-full bg-mint px-2 py-1 text-[11px] font-semibold text-emerald-800">{series.delta}</span>
            </div>
            <svg viewBox="0 0 300 170" className="mt-5 h-48 w-full">
              {series.bars.map((v, i) => {
                const h = Math.min(118, v * 0.85);
                return (
                <rect
                  key={i}
                  x={18 + i * 42}
                  y={148 - h}
                  width="18"
                  height={h}
                  rx="8"
                  fill={i === 3 ? '#3B5BFF' : '#C7D2FE'}
                />
                );
              })}
              <polyline fill="none" stroke="#3B5BFF" strokeWidth="2" strokeDasharray="5 5" points={linePoints} />
              {DAYS[locale].map((d, i) => (
                <text key={d} x={16 + i * 42} y="166" fontSize="10" fill="#6B6B76">{d}</text>
              ))}
            </svg>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
