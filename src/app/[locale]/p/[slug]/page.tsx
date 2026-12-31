import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { MiniSite } from '@/features/offplan-immersive/MiniSite';
import { asDevLocale } from '@/lib/dev-locale';
import { getDeveloperProjectBySlug } from '@/lib/data';
import { programmeDescription, programmeTitle, toOffPlanProgramme } from '@/lib/programmes';
import { routing, type Locale } from '@/i18n/routing';
import { buildMetadata } from '@/lib/seo';

export const dynamicParams = true;
export const dynamic = 'force-dynamic';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const locKey = asDevLocale(locale);
  const project = await getDeveloperProjectBySlug(slug);
  if (!project) return { title: 'Tivela', robots: { index: false, follow: true } };
  const programme = toOffPlanProgramme(project);
  return buildMetadata({
    title: `${programmeTitle(programme, locKey)} — Tivela`,
    description: (programmeDescription(programme, locKey) || programme.city).slice(0, 155),
    path: `/p/${slug}`,
    locale: locKey as Locale,
    ogImage: programme.coverSrc
  });
}

export default async function ProgrammeMiniSitePage({
  params
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const locKey = asDevLocale(locale);
  setRequestLocale(locale);
  const project = await getDeveloperProjectBySlug(slug);
  if (!project) notFound();
  return <MiniSite locale={locKey} slug={slug} />;
}
