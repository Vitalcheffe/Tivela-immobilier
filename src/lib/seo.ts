import type { Metadata } from 'next';
import { SITE } from './constants';
import type { Locale } from '@/i18n/routing';
import type { CurrencyCode, Neighborhood, Property } from './types';
import { convert } from './currency';
import { FALLBACK_RATES } from './constants';

const CORRIDOR_DESCRIPTION =
  'Marketplace immobilière et studio d’intelligence marché. Maroc ↔ Émirats Arabes Unis.';

const AREA_SERVED = [
  'Casablanca',
  'Bouskoura',
  'Marrakech',
  'Rabat',
  'Tanger',
  'Agadir',
  'Dubai'
] as const;

export function siteOrigin(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || 'https://tivela.ma').replace(/\/$/, '');
}

export function absoluteUrl(path = ''): string {
  return `${siteOrigin()}${path}`;
}

export function localePath(locale: string, path = ''): string {
  return `/${locale}${path}`;
}

export function languageAlternates(path = ''): Record<string, string> {
  return {
    fr: absoluteUrl(localePath('fr', path)),
    en: absoluteUrl(localePath('en', path)),
    ar: absoluteUrl(localePath('ar', path)),
    'x-default': absoluteUrl(localePath('fr', path))
  };
}

interface MetaInput {
  title: string;
  description: string;
  path: string;
  locale: Locale;
  ogImage?: string;
  index?: boolean;
}

export function buildMetadata({ title, description, path, locale, ogImage, index = true }: MetaInput): Metadata {
  const url = absoluteUrl(localePath(locale, path));
  const image = ogImage ?? '/opengraph-image';
  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: languageAlternates(path)
    },
    openGraph: {
      title,
      description,
      url,
      siteName: SITE.name,
      locale: locale === 'ar' ? 'ar_MA' : locale === 'en' ? 'en_GB' : 'fr_MA',
      type: 'website',
      images: [{ url: absoluteUrl(image), width: 1200, height: 630, alt: title }]
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [absoluteUrl(image)]
    },
    robots: index ? { index: true, follow: true } : { index: false, follow: false }
  };
}

export function buildOrganizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE.name,
    alternateName: SITE.shortName,
    url: absoluteUrl(),
    logo: absoluteUrl('/favicon.svg'),
    image: absoluteUrl('/opengraph-image'),
    description: CORRIDOR_DESCRIPTION,
    areaServed: [
      { '@type': 'Country', name: 'Morocco' },
      { '@type': 'Country', name: 'United Arab Emirates' },
      ...AREA_SERVED.map((name) => ({ '@type': 'City', name }))
    ],
    knowsLanguage: ['fr', 'en', 'ar'],
    ...(SITE.contactEmail ? { email: SITE.contactEmail } : {}),
    ...(SITE.contactPhone ? { telephone: SITE.contactPhone } : {})
  };
}

export function buildRealEstateAgentJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'RealEstateAgent',
    name: SITE.name,
    url: absoluteUrl(),
    image: absoluteUrl('/opengraph-image'),
    description: CORRIDOR_DESCRIPTION,
    logo: absoluteUrl('/favicon.svg'),
    areaServed: [...AREA_SERVED],
    address: {
      '@type': 'PostalAddress',
      addressCountry: 'MA'
    },
    knowsLanguage: ['fr', 'en', 'ar'],
    ...(SITE.contactEmail ? { email: SITE.contactEmail } : {}),
    ...(SITE.contactPhone ? { telephone: SITE.contactPhone } : {})
  };
}

/** JSON-LD — RealEstateAgent (organisation Tivela). Conservé pour les pages existantes. */
export function realEstateAgentJsonLd() {
  return buildRealEstateAgentJsonLd();
}

export function buildListingJsonLd(p: Property, n: Neighborhood | null, locale: Locale = 'fr') {
  const priceUsd = Math.round(convert(p.base_price, p.currency, 'USD', FALLBACK_RATES));
  const image = p.gallery[0]?.src ? [absoluteUrl(p.gallery[0].src)] : undefined;
  const name = locale === 'ar' ? p.title_ar : locale === 'en' ? p.title_en : p.title_fr;
  const description = locale === 'ar' ? p.description_ar : locale === 'en' ? p.description_en : p.description_fr;
  return {
    '@context': 'https://schema.org',
    '@type': 'RealEstateListing',
    name,
    description,
    url: absoluteUrl(`/${locale}/collection/${p.slug}`),
    inLanguage: locale,
    ...(image ? { image } : {}),
    ...(n
      ? {
          contentLocation: {
            '@type': 'Place',
            name: n.name_fr,
            address: {
              '@type': 'PostalAddress',
              addressLocality: n.city_label_fr,
              addressCountry: n.country === 'MA' ? 'MA' : 'AE'
            }
          }
        }
      : {}),
    ...(priceUsd > 0
      ? {
          offers: {
            '@type': 'Offer',
            price: p.base_price,
            priceCurrency: p.currency as CurrencyCode,
            availability: 'https://schema.org/InStock'
          }
        }
      : {})
  };
}

/** JSON-LD — Residence + Offer pour une fiche programme. Conservé pour les pages existantes. */
export function residenceJsonLd(p: Property, n: Neighborhood | null) {
  const priceUsd = Math.round(convert(p.base_price, p.currency, 'USD', FALLBACK_RATES));
  return {
    '@context': 'https://schema.org',
    '@type': 'Residence',
    name: p.title_fr,
    description: p.description_fr,
    ...(n
      ? {
          address: {
            '@type': 'PostalAddress',
            addressLocality: n.city_label_fr,
            addressCountry: n.country === 'MA' ? 'MA' : 'AE'
          }
        }
      : {}),
    numberOfRooms: p.bedrooms_max ?? undefined,
    floorSize: { '@type': 'QuantitativeValue', minValue: p.surface_min, maxValue: p.surface_max, unitCode: 'MTK' },
    ...(p.gallery[0]?.src
      ? { image: [absoluteUrl(p.gallery[0].src)] }
      : {}),
    ...(priceUsd > 0
      ? {
          makesOffer: {
            '@type': 'Offer',
            price: p.base_price,
            priceCurrency: p.currency as CurrencyCode,
            availability: 'https://schema.org/InStock',
            ...(n ? { availableAtOrFrom: { '@type': 'Place', name: n.name_fr } } : {})
          }
        }
      : {})
  };
}

export function buildBreadcrumbJsonLd(items: { name: string; url: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.url)
    }))
  };
}

/** JSON-LD — BreadcrumbList. Conservé pour les pages existantes. */
export function breadcrumbJsonLd(items: { name: string; url: string }[]) {
  return buildBreadcrumbJsonLd(items);
}

export function buildFaqJsonLd(items: { question: string; answer: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer
      }
    }))
  };
}

/** JSON-LD — FAQPage. Conservé pour les pages marché. */
export function faqJsonLd(items: { question: string; answer: string }[]) {
  return buildFaqJsonLd(items);
}

export function buildWebsiteJsonLd(locale: Locale = 'fr') {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE.name,
    url: absoluteUrl(`/${locale}`),
    inLanguage: locale,
    publisher: {
      '@type': 'Organization',
      name: SITE.name,
      url: absoluteUrl()
    },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${absoluteUrl(`/${locale}/collection`)}?q={search_term_string}`
      },
      'query-input': 'required name=search_term_string'
    }
  };
}

export function buildSiteGraphJsonLd(locale: Locale) {
  return [
    buildOrganizationJsonLd(),
    buildRealEstateAgentJsonLd(),
    buildWebsiteJsonLd(locale),
    buildBreadcrumbJsonLd([{ name: SITE.shortName, url: `/${locale}` }])
  ];
}

export function buildTivelaFaqJsonLd() {
  return buildFaqJsonLd([
    {
      question: 'Qu’est-ce que Tivela Immobilier ?',
      answer:
        'Tivela Immobilier est une marketplace immobilière et un studio de commercialisation IA reliant le Maroc et les Émirats Arabes Unis. Le site public est disponible en français, anglais et arabe.'
    },
    {
      question: 'Quelles villes Tivela couvre-t-elle ?',
      answer:
        'Le catalogue et les guides marché couvrent 56 zones au Maroc et à Dubaï, dont Casablanca, Bouskoura, Rabat, Marrakech, Tanger, Agadir, Mohammedia et Dubaï (Palm Jumeirah, Downtown, Dubai Hills, Marina, Business Bay, JVC, Creek Harbour, Emirates Hills, Meydan). Abu Dhabi, Ras Al Khaimah et Charjah ne sont pas encore des marchés publiés.'
    },
    {
      question: 'Les prix et rendements sont-ils contractuels ?',
      answer:
        'Non. Les prix, rendements, estimations et échéanciers publiés sont indicatifs. Les programmes de démonstration sont étiquetés et remplaçables depuis la base catalogue.'
    },
    {
      question: 'Comment fonctionne l’estimation Tivela ?',
      answer:
        'Smart Estimate Tivela produit une fourchette basse / médiane / haute à partir de la médiane de zone, de la surface, du type, de l’état et des équipements. Cette lecture n’est pas une expertise immobilière contractuelle.'
    }
  ]);
}
