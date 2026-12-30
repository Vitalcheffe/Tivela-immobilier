import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { OwnerLanding } from '@/components/dashboards/owner/OwnerLanding';
import { ownerCopy } from '@/components/dashboards/owner/copy';
import { asDashLocale } from '@/components/dashboards/owner/locale';
import { JsonLd } from '@/components/ui/JsonLd';
import { routing, type Locale } from '@/i18n/routing';
import { breadcrumbJsonLd, buildFaqJsonLd, buildMetadata, localePath } from '@/lib/seo';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = asDashLocale(locale);
  const copy = ownerCopy(loc);
  return buildMetadata({
    title: copy.landingTitle,
    description: copy.landingDescription,
    path: '/pour-proprietaires',
    locale: loc as Locale,
    ogImage: '/media/editorial/villa-pool-white.jpg'
  });
}

export default async function OwnerLandingPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const loc = asDashLocale(locale);
  const copy = ownerCopy(loc);
  setRequestLocale(locale);

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: 'Tivela', url: localePath(loc) },
            { name: copy.landingEyebrow, url: localePath(loc, '/pour-proprietaires') }
          ]),
          buildFaqJsonLd(copy.faqs.map((faq) => ({ question: faq.q, answer: faq.a })))
        ]}
      />
      <OwnerLanding locale={loc} />
    </>
  );
}
