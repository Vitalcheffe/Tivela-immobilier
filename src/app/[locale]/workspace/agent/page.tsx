import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { AgentWorkspace } from '@/components/dashboards/agent/AgentWorkspace';
import { agentCopy } from '@/components/dashboards/agent/copy';
import { asDashLocale } from '@/components/dashboards/agent/locale';
import { routing, type Locale } from '@/i18n/routing';
import { buildMetadata } from '@/lib/seo';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = asDashLocale(locale);
  const copy = agentCopy(loc);
  return buildMetadata({
    title: copy.metaTitle,
    description: copy.metaDescription,
    path: '/workspace/agent',
    locale: loc as Locale
  });
}

export default async function AgentWorkspacePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <AgentWorkspace locale={asDashLocale(locale)} variant="full" />;
}
