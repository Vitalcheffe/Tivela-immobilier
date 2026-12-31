'use client';

import { useState } from 'react';
import { useLocale } from 'next-intl';
import { BarChart3, Sparkles, Users } from 'lucide-react';
import { useCurrency } from '@/components/providers/CurrencyProvider';
import { medianInCurrency } from '@/lib/market/compare-currency';
import { formatNumber } from '@/lib/currency';
import { Link } from '@/i18n/navigation';

const STEPS = {
  fr: [
    { n: '01', title: 'Médianes de zone Maroc ↔ Émirats', text: 'Prix au m² et rendements indicatifs, sourcés lorsque possible. Jamais présentés comme un stock d’annonces.' },
    { n: '02', title: 'Smart Estimate', text: 'Une fourchette de valorisation à partir du bien et du quartier. Lecture indicative, non contractuelle.' },
    { n: '03', title: 'Du guide marché à la visite', text: 'Comparer deux zones, puis ouvrir le catalogue ou un programme dès qu’une fiche réelle est publiée.' }
  ],
  en: [
    { n: '01', title: 'Morocco ↔ UAE zone medians', text: 'Price per m² and indicative yields, sourced where possible. Never presented as listing inventory.' },
    { n: '02', title: 'Smart Estimate', text: 'A valuation range from the home and the neighbourhood. Indicative, not contractual.' },
    { n: '03', title: 'From market guide to viewing', text: 'Compare two zones, then open the catalogue or a programme once a real listing is published.' }
  ],
  ar: [
    { n: '01', title: 'وسطاء المناطق المغرب ↔ الإمارات', text: 'سعر المتر والعوائد الإرشادية، موثّقة حيث أمكن. لا تُعرض كمخزون إعلانات.' },
    { n: '02', title: 'التقدير الذكي', text: 'نطاق تقييم حسب العقار والحي. قراءة إرشادية وغير تعاقدية.' },
    { n: '03', title: 'من دليل السوق إلى الزيارة', text: 'قارن منطقتين ثم افتح الكتالوج أو مشروعاً حال نشر بطاقة حقيقية.' }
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
            <>ذكاء السوق، <em className="font-editorial">بلا حجم مختلق.</em></>
          ) : locale === 'en' ? (
            <>Market intelligence, <em className="font-editorial">without invented volume.</em></>
          ) : (
            <>Intelligence de marché, <em className="font-editorial">sans volume inventé.</em></>
          )}
        </h2>
        <p className="max-w-md text-sm leading-6 text-muted">
          {locale === 'ar'
            ? 'وسطاء المناطق والتقدير والمقارنة. الأرقام إرشادية، ولا تُعرض كمخزون إعلانات.'
            : locale === 'en'
              ? 'Zone medians, estimates and comparison. Figures are indicative and never shown as listing inventory.'
              : 'Médianes de zone, estimation et comparaison. Les chiffres sont indicatifs et ne sont jamais présentés comme un stock d’annonces.'}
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
                <select value={zoneA.slug} onChange={(event) => setLeft(event.target.value)} aria-label={locale === 'en' ? 'First zone' : locale === 'ar' ? 'المنطقة الأولى' : 'Première zone'} className="input !rounded-full text-sm">
                  {zones.map((zone) => <option key={zone.slug} value={zone.slug}>{zone.name}</option>)}
                </select>
                <select value={zoneB.slug} onChange={(event) => setRight(event.target.value)} aria-label={locale === 'en' ? 'Second zone' : locale === 'ar' ? 'المنطقة الثانية' : 'Deuxième zone'} className="input !rounded-full text-sm">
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
          ) : (
            <div className="w-full max-w-[420px] rounded-[28px] border border-[#E7E3DC] bg-white p-6">
              <p className="text-sm font-semibold">
                {locale === 'en' ? 'Zone medians will appear here' : locale === 'ar' ? 'ستظهر وسطاء المناطق هنا' : 'Les médianes de zone s’afficheront ici'}
              </p>
              <p className="mt-2 text-sm leading-6 text-[#5C5852]">
                {locale === 'en'
                  ? 'Market guides stay available even while the listing catalogue is empty.'
                  : locale === 'ar'
                    ? 'تبقى أدلة السوق متاحة حتى عندما يكون كتالوج الإعلانات فارغاً.'
                    : 'Les guides marché restent disponibles même lorsque le catalogue d’annonces est vide.'}
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link href="/marche" className="btn-primary">
                  {locale === 'en' ? 'Open market guides' : locale === 'ar' ? 'افتح أدلة السوق' : 'Ouvrir les guides marché'}
                </Link>
                <Link href="/marche/comparer" className="btn-secondary">
                  {locale === 'en' ? 'Compare zones' : locale === 'ar' ? 'مقارنة المناطق' : 'Comparer les zones'}
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
