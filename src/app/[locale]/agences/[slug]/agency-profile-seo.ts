import type { AgencyLocale } from '@/components/agencies/agency-locale';
import { countryLabel } from '@/components/agencies/agency-locale';
import type { PublicAgency } from '@/lib/types';
import { absoluteUrl, localePath } from '@/lib/seo';

export function agencyProfileJsonLd(locale: AgencyLocale, agency: PublicAgency) {
  const path = `/agences/${agency.slug}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'RealEstateAgent',
    name: agency.name,
    url: absoluteUrl(localePath(locale, path)),
    address: {
      '@type': 'PostalAddress',
      addressLocality: agency.city,
      addressCountry: agency.country
    },
    areaServed: countryLabel(agency.country, locale)
  };
}
