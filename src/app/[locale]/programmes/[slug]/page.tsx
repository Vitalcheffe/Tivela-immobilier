import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { DevelopmentDetail } from '@/components/developments/DevelopmentDetail';
import { DETAIL_COPY } from '@/components/developments/copy';
import { asDevLocale } from '@/components/developments/plan-math';
import { JsonLd } from '@/components/ui/JsonLd';
import { getDeveloperProjectBySlug } from '@/lib/data';
import { routing, type Locale } from '@/i18n/routing';
import { absoluteUrl, breadcrumbJsonLd, buildMetadata, localePath } from '@/lib/seo';

export const dynamicParams = true;

export function generateStaticParams() {
  // Aucun slug pré-généré : les programmes réels (base `developer_projects`)
  // sont rendus à la demande ; une base vide ne fabrique aucune page.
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
    return {
      title: DETAIL_COPY[locKey].missing,
      robots: { index: false, follow: true }
    };
  }
  const place = [project.zone, project.city].filter(Boolean).join(', ');
  return buildMetadata({
    title: `${project.title} — ${place} | Tivela`,
    description: DETAIL_COPY[locKey].realFields.slice(0, 155),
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
  const t = DETAIL_COPY[locKey];

  if (!project) notFound();

  const residence: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Residence',
    name: project.title,
    url: absoluteUrl(localePath(locKey, `/programmes/${slug}`)),
    address: {
      '@type': 'PostalAddress',
      addressLocality: project.city,
      ...(project.zone ? { addressRegion: project.zone } : {}),
      addressCountry: project.country
    }
  };
  if (project.price_from_mad != null) {
    residence.makesOffer = {
      '@type': 'Offer',
      price: project.price_from_mad,
      priceCurrency: 'MAD',
      availability: 'https://schema.org/PreOrder'
    };
  } else if (project.price_from_aed != null) {
    residence.makesOffer = {
      '@type': 'Offer',
      price: project.price_from_aed,
      priceCurrency: 'AED',
      availability: 'https://schema.org/PreOrder'
    };
  }

  return (
    <>
      <JsonLd
        data={[
          residence,
          breadcrumbJsonLd([
            { name: 'Tivela', url: localePath(locKey) },
            { name: t.crumbs, url: localePath(locKey, '/programmes') },
            { name: project.title, url: localePath(locKey, `/programmes/${slug}`) }
          ])
        ]}
      />
      <DevelopmentDetail locale={locKey} project={project} />
    </>
  );
}
