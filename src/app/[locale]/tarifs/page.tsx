import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { PRICING_COPY } from '@/components/pricing/copy';
import { PricingPlans } from '@/components/pricing/PricingPlans';
import { JsonLd } from '@/components/ui/JsonLd';
import { asPricingLocale } from '@/lib/pricing';
import { routing, type Locale } from '@/i18n/routing';
import { breadcrumbJsonLd, buildFaqJsonLd, buildMetadata, localePath } from '@/lib/seo';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = asPricingLocale(locale);
  return buildMetadata({
    title: PRICING_COPY[loc].metaTitle,
    description: PRICING_COPY[loc].metaDescription,
    path: '/tarifs',
    locale: loc as Locale
  });
}

export default async function TarifsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const loc = asPricingLocale(locale);
  setRequestLocale(locale);
  const copy = PRICING_COPY[loc];

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: 'Tivela', url: localePath(loc) },
            { name: loc === 'ar' ? 'الأسعار' : loc === 'en' ? 'Pricing' : 'Tarifs', url: localePath(loc, '/tarifs') }
          ]),
          buildFaqJsonLd(copy.faq.map((item) => ({ question: item.q, answer: item.a })))
        ]}
      />
      <div className="border-b border-line bg-surface">
        <div className="mx-auto max-w-site px-4 py-12 md:px-6 md:py-16">
          <p className="eyebrow">{copy.eyebrow}</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight md:text-5xl">{copy.title}</h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted">{copy.subtitle}</p>
        </div>
      </div>
      <div className="mx-auto max-w-site px-4 py-10 md:px-6 md:py-14">
        <PricingPlans />
      </div>
    </>
  );
}
