import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { AgencyLanding } from '@/components/dashboards/agency/AgencyLanding';
import { PartnerLeadForm } from '@/components/partner/PartnerLeadForm';
import { agencyCopy } from '@/components/dashboards/agency/copy';
import { asDashLocale } from '@/components/dashboards/agency/locale';
import { JsonLd } from '@/components/ui/JsonLd';
import { routing, type Locale } from '@/i18n/routing';
import { breadcrumbJsonLd, buildFaqJsonLd, buildMetadata, localePath } from '@/lib/seo';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = asDashLocale(locale);
  const copy = agencyCopy(loc);
  return buildMetadata({
    title: `${copy.landingEyebrow} — Tivela Immobilier`,
    description: copy.landingLead,
    path: '/pour-agences',
    locale: loc as Locale
  });
}

export default async function PourAgencesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const loc = asDashLocale(locale);
  const copy = agencyCopy(loc);
  setRequestLocale(locale);

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: 'Tivela', url: localePath(loc) },
            { name: copy.landingEyebrow, url: localePath(loc, '/pour-agences') }
          ]),
          buildFaqJsonLd(copy.faq.map((item) => ({ question: item.q, answer: item.a })))
        ]}
      />
      <AgencyLanding locale={loc} />
      <PartnerLeadForm locale={loc} role="agency" />
    </>
  );
}
