import type { Metadata } from 'next';
import Link from 'next/link';
import { setRequestLocale } from 'next-intl/server';
import { AgencyProfileView } from '@/components/agencies/AgencyProfileView';
import { JsonLd } from '@/components/ui/JsonLd';
import { agencies, asAgencyLocale, cityLabel, getAgencyBySlug, loc } from '@/data/agencies';
import { routing, type Locale } from '@/i18n/routing';
import { absoluteUrl, breadcrumbJsonLd, buildMetadata, localePath } from '@/lib/seo';

export const dynamicParams = true;

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => agencies.map((agency) => ({ locale, slug: agency.slug })));
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const agency = getAgencyBySlug(slug);
  if (!agency) {
    return {
      title: locale === 'ar' ? 'الملف غير موجود — تيڤيلا' : locale === 'en' ? 'Profile not found — Tivela' : 'Profil introuvable — Tivela',
      robots: { index: false, follow: true }
    };
  }
  const locKey = asAgencyLocale(locale);
  const name = loc(locKey, agency.name);
  const city = cityLabel(agency.city, locKey);
  return buildMetadata({
    title: `${name} — ${city} | Tivela`,
    description: loc(locKey, agency.tagline).slice(0, 155),
    path: `/agences/${slug}`,
    locale: locKey as Locale,
    ogImage: agency.coverImage
  });
}

export default async function AgencyProfilePage({
  params
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const locKey = asAgencyLocale(locale);
  setRequestLocale(locale);
  const agency = getAgencyBySlug(slug);
  if (!agency) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-6 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">Tivela</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">
          {locKey === 'ar' ? 'الملف غير موجود' : locKey === 'en' ? 'Profile not found' : 'Profil introuvable'}
        </h1>
        <p className="mt-3 text-sm text-muted">
          {locKey === 'ar'
            ? 'هذه الوكالة ليست في الدليل الموثّق.'
            : locKey === 'en'
              ? 'This agency is not in the verified directory.'
              : 'Cette agence n’est pas dans l’annuaire vérifié.'}
        </p>
        <Link href={`/${locKey}/agences`} className="btn-primary mt-8">
          {locKey === 'ar' ? 'العودة إلى الدليل' : locKey === 'en' ? 'Back to the directory' : 'Retour à l’annuaire'}
        </Link>
      </div>
    );
  }

  const name = loc(locKey, agency.name);
  const city = cityLabel(agency.city, locKey);
  const url = absoluteUrl(localePath(locKey, `/agences/${slug}`));

  const realEstateAgent = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateAgent',
    name,
    url,
    image: absoluteUrl(agency.coverImage),
    description: loc(locKey, agency.bio),
    areaServed: [city, ...agency.areas.map((area) => loc(locKey, area))],
    knowsLanguage: agency.languages,
    address: {
      '@type': 'PostalAddress',
      addressLocality: city,
      addressCountry: agency.market
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: agency.rating,
      reviewCount: agency.reviewCount,
      bestRating: 5,
      worstRating: 1
    }
  };

  return (
    <>
      <JsonLd
        data={[
          realEstateAgent,
          breadcrumbJsonLd([
            { name: 'Tivela', url: localePath(locKey) },
            { name: locKey === 'ar' ? 'الوكالات' : locKey === 'en' ? 'Agencies' : 'Agences', url: localePath(locKey, '/agences') },
            { name, url: localePath(locKey, `/agences/${slug}`) }
          ])
        ]}
      />
      <AgencyProfileView locale={locKey} agency={agency} />
    </>
  );
}
