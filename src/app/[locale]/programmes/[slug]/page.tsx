import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { ProgrammeExperience } from '@/features/catalogue/ProgrammeExperience';
import { loadCatalogueProgramme } from '@/features/catalogue/load-programme';
import { DETAIL_COPY } from '@/components/developments/copy';
import { asDevLocale } from '@/lib/dev-locale';
import { JsonLd } from '@/components/ui/JsonLd';
import { programmeDescription, programmeTitle } from '@/lib/programmes';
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
  const bundle = await loadCatalogueProgramme(slug);
  if (!bundle) notFound();
  const programme = bundle.programme;
  return {
    ...buildMetadata({
      title: `${programmeTitle(programme, locKey)} — Tivela`,
      description: (programmeDescription(programme, locKey) || [programme.zone, programme.city].filter(Boolean).join(', ')).slice(0, 155),
      path: `/programmes/${slug}`,
      locale: locKey as Locale,
      ogImage: programme.coverSrc
    }),
    ...(bundle.fixture ? { robots: { index: false, follow: false } } : {})
  };
}

export default async function ProgrammeDetailPage({
  params
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const locKey = asDevLocale(locale);
  setRequestLocale(locale);
  const bundle = await loadCatalogueProgramme(slug);
  if (!bundle) notFound();
  const programme = bundle.programme;
  const t = DETAIL_COPY[locKey];
  const faq = bundle.faq.length
    ? bundle.faq.map((item) => ({
        question: locKey === 'ar' ? item.q_ar : locKey === 'en' ? item.q_en : item.q_fr,
        answer: locKey === 'ar' ? item.a_ar : locKey === 'en' ? item.a_en : item.a_fr
      }))
    : [
        {
          question: locKey === 'en' ? 'Who develops this programme?' : 'Qui porte ce programme ?',
          answer: programme.developerName || (locKey === 'en' ? 'The developer name is shown only when the published record includes it.' : 'Le nom du promoteur n’apparaît que s’il figure dans la fiche publiée.')
        },
        {
          question: locKey === 'en' ? 'Are prices and delivery dates contractual?' : 'Les prix et la livraison sont-ils contractuels ?',
          answer: locKey === 'en' ? 'No. Published prices, availability and delivery dates are indicative.' : 'Non. Les prix, disponibilités et dates de livraison publiés sont indicatifs.'
        }
      ];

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
          buildFaqJsonLd(faq)
        ]}
      />
      <ProgrammeExperience locale={locKey} bundle={bundle} />
    </>
  );
}
