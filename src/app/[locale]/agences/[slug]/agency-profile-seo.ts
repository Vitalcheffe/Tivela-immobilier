import { cityLabel, loc, type AgencyLocale, type AgencyProfile } from '@/data/agencies';
import { absoluteUrl, breadcrumbJsonLd, localePath } from '@/lib/seo';
import { agencyDossierMetrics } from '@/components/agencies/agency-dossier';

export function agencyProfileJsonLd(locale: AgencyLocale, agency: AgencyProfile) {
  const name = loc(locale, agency.name);
  const city = cityLabel(agency.city, locale);
  const path = `/agences/${agency.slug}`;
  const url = absoluteUrl(localePath(locale, path));
  const metrics = agencyDossierMetrics(agency);
  const areaServed = [city, ...agency.areas.map((area) => loc(locale, area))];

  const realEstateAgent = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateAgent',
    name,
    url,
    image: absoluteUrl(agency.coverImage),
    description: loc(locale, agency.bio),
    areaServed: [...new Set(areaServed)],
    knowsLanguage: agency.languages,
    address: {
      '@type': 'PostalAddress',
      addressLocality: city,
      addressCountry: agency.market
    },
    parentOrganization: {
      '@type': 'Organization',
      name: 'Tivela Immobilier',
      url: absoluteUrl()
    },
    makesOffer: {
      '@type': 'Offer',
      itemOffered: {
        '@type': 'Service',
        name: locale === 'en' ? 'Seller mandate representation' : locale === 'ar' ? 'تمثيل تفويض البائع' : 'Représentation de mandat vendeur',
        areaServed: agency.areas.map((area) => loc(locale, area))
      }
    },
    additionalProperty: [
      {
        '@type': 'PropertyValue',
        name: locale === 'en' ? 'Showcase listings' : locale === 'ar' ? 'عقارات ملف العرض' : 'Biens du dossier vitrine',
        value: metrics.listings
      },
      {
        '@type': 'PropertyValue',
        name: locale === 'en' ? 'Team seats' : locale === 'ar' ? 'مقاعد الفريق' : 'Sièges équipe',
        value: metrics.seats
      },
      {
        '@type': 'PropertyValue',
        name: locale === 'en' ? 'Response SLA (hours)' : locale === 'ar' ? 'أجل الرد (ساعات)' : 'SLA de réponse (heures)',
        value: metrics.slaHours
      }
    ]
  };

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
