import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { AgentLanding } from '@/components/dashboards/agent/AgentLanding';
import { agentCopy } from '@/components/dashboards/agent/copy';
import { asDashLocale } from '@/components/dashboards/agent/locale';
import { JsonLd } from '@/components/ui/JsonLd';
import { routing, type Locale } from '@/i18n/routing';
import { breadcrumbJsonLd, buildFaqJsonLd, buildMetadata, localePath } from '@/lib/seo';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = asDashLocale(locale);
  const copy = agentCopy(loc);
  return buildMetadata({
    title: `${copy.landingEyebrow} — Tivela Immobilier`,
    description: copy.landingLead,
    path: '/pour-agents',
    locale: loc as Locale
  });
}

export default async function PourAgentsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const loc = asDashLocale(locale);
  const copy = agentCopy(loc);
  setRequestLocale(locale);

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: 'Tivela', url: localePath(loc) },
            { name: copy.landingEyebrow, url: localePath(loc, '/pour-agents') }
          ]),
          buildFaqJsonLd(copy.faq.map((item) => ({ question: item.q, answer: item.a })))
        ]}
      />
      <AgentLanding locale={loc} />
    </>
  );
}
