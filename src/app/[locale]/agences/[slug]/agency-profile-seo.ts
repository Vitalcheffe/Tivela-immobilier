import type { AgencyLocale } from '@/components/agencies/agency-locale';
import { countryLabel } from '@/components/agencies/agency-locale';
import type { PublicAgency } from '@/lib/types';
import { absoluteUrl, breadcrumbJsonLd, localePath } from '@/lib/seo';

/** JSON-LD du dossier d'agence — champs réels de la table `agencies` uniquement. */
export function agencyProfileJsonLd(locale: AgencyLocale, agency: PublicAgency) {
  const name = agency.name;
  const city = agency.city;
  const country = countryLabel(agency.country, locale);
  const path = `/agences/${agency.slug}`;
  const url = absoluteUrl(localePath(locale, path));

  const realEstateAgent: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateAgent',
    name,
    url,
    description:
      locale === 'en'
        ? `Verified agency in ${city}, ${country}, on the Tivela Morocco ↔ UAE corridor.`
        : locale === 'ar'
          ? `وكالة موثّقة في ${city}، ${country}، على ممر المغرب ↔ الإمارات عبر تيڤيلا.`
          : `Agence vérifiée à ${city}, ${country}, sur le corridor Maroc ↔ Émirats via Tivela.`,
    address: {
      '@type': 'PostalAddress',
      addressLocality: city,
      addressCountry: agency.country
    },
    parentOrganization: {
      '@type': 'Organization',
      name: 'Tivela Immobilier',
      url: absoluteUrl()
    }
  };
  if (agency.license_number) {
    realEstateAgent.identifier = {
      '@type': 'PropertyValue',
      name: locale === 'en' ? 'Licence' : locale === 'ar' ? 'الرخصة' : 'Licence',
      value: agency.license_number
    };
  }

  return [
    realEstateAgent,
    breadcrumbJsonLd([
      { name: 'Tivela', url: localePath(locale) },
      {
        name: locale === 'ar' ? 'الوكالات' : locale === 'en' ? 'Agencies' : 'Agences',
        url: localePath(locale, '/agences')
      },
      { name, url: localePath(locale, path) }
    ])
  ];
}
