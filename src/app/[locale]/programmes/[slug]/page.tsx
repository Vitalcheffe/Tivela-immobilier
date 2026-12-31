import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { DevelopmentDetail } from '@/components/developments/DevelopmentDetail';
import { ImmersiveProgramme } from '@/features/offplan-immersive/ImmersiveProgramme';
import { DETAIL_COPY } from '@/components/developments/copy';
import { asDevLocale } from '@/lib/dev-locale';
import { JsonLd } from '@/components/ui/JsonLd';
import { getDeveloperProjectBySlug } from '@/lib/data';
import { programmeDescription, programmeTitle, toOffPlanProgramme } from '@/lib/programmes';
import { routing, type Locale } from '@/i18n/routing';
import { absoluteUrl, breadcrumbJsonLd, buildFaqJsonLd, buildMetadata, localePath } from '@/lib/seo';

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
  if (!project) {
    return { title: DETAIL_COPY[locKey].missing, robots: { index: false, follow: true } };
  }
  const programme = toOffPlanProgramme(project);
  return buildMetadata({
    title: `${programmeTitle(programme, locKey)} — Tivela`,
    description: (programmeDescription(programme, locKey) || [programme.zone, programme.city].filter(Boolean).join(', ')).slice(0, 155),
    path: `/programmes/${slug}`,
    locale: locKey as Locale,
    ogImage: programme.coverSrc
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
  const programme = toOffPlanProgramme(project);
  const t = DETAIL_COPY[locKey];

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: 'Tivela', url: localePath(locKey) },
            { name: t.crumbs, url: localePath(locKey, '/programmes') },
            { name: programmeTitle(programme, locKey), url: localePath(locKey, `/programmes/${slug}`) }
          ]),
          {
            '@context': 'https://schema.org',
            '@type': 'RealEstateListing',
            name: programmeTitle(programme, locKey),
            description: programmeDescription(programme, locKey),
            url: absoluteUrl(localePath(locKey, `/programmes/${slug}`)),
            inLanguage: locKey,
            ...(programme.coverSrc ? { image: [programme.coverSrc.startsWith('http') ? programme.coverSrc : absoluteUrl(programme.coverSrc)] } : {}),
            contentLocation: {
              '@type': 'Place',
              name: programme.zone || programme.city,
              address: {
                '@type': 'PostalAddress',
                addressLocality: programme.city,
                addressCountry: programme.country
              }
            },
            ...(programme.priceFrom
              ? {
                  offers: {
                    '@type': 'Offer',
                    price: programme.priceFrom,
                    priceCurrency: programme.currency,
                    availability: 'https://schema.org/InStock'
                  }
                }
              : {})
          },
          buildFaqJsonLd([
            {
              question: locKey === 'en' ? 'Who develops this programme?' : 'Qui porte ce programme ?',
              answer: programme.developerName || (locKey === 'en' ? 'The developer name is shown only when the published record includes it.' : 'Le nom du promoteur n’apparaît que s’il figure dans la fiche publiée.')
            },
            {
              question: locKey === 'en' ? 'Are prices and delivery dates contractual?' : 'Les prix et la livraison sont-ils contractuels ?',
              answer: locKey === 'en' ? 'No. Published prices, availability and delivery dates are indicative.' : 'Non. Les prix, disponibilités et dates de livraison publiés sont indicatifs.'
            }
          ])
        ]}
      />
      <DevelopmentDetail locale={locKey} programme={programme} />
      <ImmersiveProgramme locale={locKey} slug={slug} />
    </>
  );
}
