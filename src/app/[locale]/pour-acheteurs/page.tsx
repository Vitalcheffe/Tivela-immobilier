import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { BuyerProspection } from '@/components/dashboards/buyer/BuyerProspection';
import { buyerCopy } from '@/components/dashboards/buyer/copy';
import { asBuyerLocale } from '@/components/dashboards/buyer/model';
import { JsonLd } from '@/components/ui/JsonLd';
import { breadcrumbJsonLd, buildMetadata, localePath } from '@/lib/seo';
import { routing, type Locale } from '@/i18n/routing';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = asBuyerLocale(locale);
  const copy = buyerCopy(loc);
  return buildMetadata({
    title: copy.metaProspectTitle,
    description: copy.metaProspectDescription,
    path: '/pour-acheteurs',
    locale: loc as Locale
  });
}

export default async function PourAcheteursPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const loc = asBuyerLocale(locale);
  const copy = buyerCopy(loc);
  setRequestLocale(locale);

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Tivela', url: localePath(loc) },
          { name: copy.prospectEyebrow, url: localePath(loc, '/pour-acheteurs') }
        ])}
      />
      <BuyerProspection locale={locale} />
    </>
  );
}
