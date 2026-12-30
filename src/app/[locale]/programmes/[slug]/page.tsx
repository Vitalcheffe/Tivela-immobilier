import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { DevelopmentDetail } from '@/components/developments/DevelopmentDetail';
import { DETAIL_COPY } from '@/components/developments/copy';
import { asDevLocale } from '@/lib/dev-locale';
import { JsonLd } from '@/components/ui/JsonLd';
import { getDeveloperProjectBySlug } from '@/lib/data';
import { routing, type Locale } from '@/i18n/routing';
import { absoluteUrl, breadcrumbJsonLd, buildMetadata, localePath } from '@/lib/seo';

export const dynamicParams = true;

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
  if (!project) {
    return { title: DETAIL_COPY[locKey].missing, robots: { index: false, follow: true } };
  }
  return buildMetadata({
    title: `${project.title} — Tivela`,
    description: [project.zone, project.city].filter(Boolean).join(', ').slice(0, 155),
    path: `/programmes/${slug}`,
    locale: locKey as Locale
  });
}

export default async function ProgrammeDetailPage({
  params
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const locKey = asDevLocale(locale);
  setRequestLocale(locale);
  const project = await getDeveloperProjectBySlug(slug);
  if (!project) notFound();
  const t = DETAIL_COPY[locKey];

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Tivela', url: localePath(locKey) },
          { name: t.crumbs, url: localePath(locKey, '/programmes') },
          { name: project.title, url: absoluteUrl(localePath(locKey, `/programmes/${slug}`)) }
        ])}
      />
      <DevelopmentDetail locale={locKey} project={project} />
    </>
  );
}
