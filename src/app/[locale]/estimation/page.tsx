import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { SmartEstimateWidget } from '@/components/estimate/SmartEstimateWidget';
import { EstimateLeadForm } from '@/components/estimate/EstimateLeadForm';
import { JsonLd } from '@/components/ui/JsonLd';
import { routing, type Locale } from '@/i18n/routing';
import { breadcrumbJsonLd, buildMetadata, localePath } from '@/lib/seo';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

const COPY = {
  fr: {
    title: 'Estimation immobilière Maroc et Émirats — Tivela',
    description: 'Estimez un bien à partir des agrégats de zone et des annonces Tivela. Si l’échantillon est trop mince, nous le disons.',
    h1: 'Estimer un bien,',
    accent: 'sans chiffre inventé',
    lead: 'Médianes de zone et annonces publiées sur Tivela. Une estimation indicative, jamais une expertise.'
  },
  en: {
    title: 'Property estimate Morocco and the UAE — Tivela',
    description: 'Value a home from zone aggregates and Tivela listings. If the sample is too thin, we say so.',
    h1: 'Value a home,',
    accent: 'without invented figures',
    lead: 'Zone medians and listings published on Tivela. An indicative estimate, never a formal valuation.'
  },
  ar: {
    title: 'تقدير عقاري المغرب والإمارات — تيڤيلا',
    description: 'قدّروا عقاراً من مجمّعات المناطق وإعلانات تيڤيلا. إذا كانت العيّنة ضعيفة نقول ذلك.',
    h1: 'قدّروا عقاراً،',
    accent: 'بلا رقم مختلق',
    lead: 'متوسطات المناطق والإعلانات المنشورة على تيڤيلا. تقدير استرشادي وليس خبرة رسمية.'
  }
} as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = (locale === 'en' || locale === 'ar' ? locale : 'fr') as Locale;
  return buildMetadata({
    title: COPY[loc].title,
    description: COPY[loc].description,
    path: '/estimation',
    locale: loc
  });
}

export default async function EstimationPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const loc = (locale === 'en' || locale === 'ar' ? locale : 'fr') as 'fr' | 'en' | 'ar';
  setRequestLocale(locale);
  const copy = COPY[loc];

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Tivela', url: localePath(loc) },
          { name: loc === 'en' ? 'Estimate' : loc === 'ar' ? 'تقدير' : 'Estimation', url: localePath(loc, '/estimation') }
        ])}
      />
      <div className="mx-auto max-w-[1180px] px-4 py-10 md:px-8 md:py-14">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C5852]">Tivela</p>
        <h1 className="mt-3 max-w-3xl font-display text-4xl font-semibold tracking-tight md:text-5xl">
          {copy.h1} <em className="font-editorial">{copy.accent}</em>
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#5C5852]">{copy.lead}</p>
        <div className="mt-8">
          <SmartEstimateWidget locale={loc} />
        </div>
        <div className="mt-8">
          <EstimateLeadForm locale={loc} />
        </div>
      </div>
    </>
  );
}
