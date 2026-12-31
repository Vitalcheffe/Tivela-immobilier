import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { DeveloperLanding } from '@/components/dashboards/developer/DeveloperLanding';
import { PartnerLeadForm } from '@/components/partner/PartnerLeadForm';
import { developerCopy } from '@/components/dashboards/developer/copy';
import { asDashLocale } from '@/components/dashboards/developer/locale';
import { JsonLd } from '@/components/ui/JsonLd';
import { routing, type Locale } from '@/i18n/routing';
import { breadcrumbJsonLd, buildFaqJsonLd, buildMetadata, localePath } from '@/lib/seo';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = asDashLocale(locale);
  const copy = developerCopy(loc);
  return buildMetadata({
    title: copy.landingTitle,
    description: copy.landingDescription,
    path: '/pour-promoteurs',
    locale: loc as Locale,
    ogImage: '/media/editorial/dubai-palm.webp'
  });
}

export default async function DeveloperLandingPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const loc = asDashLocale(locale);
  const copy = developerCopy(loc);
  setRequestLocale(locale);

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: 'Tivela', url: localePath(loc) },
            { name: copy.landingEyebrow, url: localePath(loc, '/pour-promoteurs') }
          ]),
          buildFaqJsonLd(copy.faqs.map((faq) => ({ question: faq.q, answer: faq.a })))
        ]}
      />
      <DeveloperLanding locale={loc} />
      <PartnerLeadForm locale={loc} role="developer" />
    </>
  );
}
