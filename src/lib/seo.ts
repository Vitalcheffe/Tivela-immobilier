import type { Metadata } from 'next';
import { SITE } from './constants';
import type { Locale } from '@/i18n/routing';
import type { CurrencyCode, Neighborhood, Property } from './types';
import { convert } from './currency';
import { FALLBACK_RATES } from './constants';

export function absoluteUrl(path = ''): string {
  return `${SITE.url.replace(/\/$/, '')}${path}`;
}

export function localePath(locale: string, path = ''): string {
  return `/${locale}${path}`;
}

interface MetaInput {
  title: string;
  description: string;
  path: string;
  locale: Locale;
  ogImage?: string;
}

export function buildMetadata({ title, description, path, locale, ogImage }: MetaInput): Metadata {
  const url = absoluteUrl(localePath(locale, path));
  const image = ogImage ?? '/og-image.jpg';
  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: {
        fr: absoluteUrl(localePath('fr', path)),
        en: absoluteUrl(localePath('en', path)),
        ar: absoluteUrl(localePath('ar', path)),
        'x-default': absoluteUrl(localePath('fr', path))
      }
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
    }
  };
}

/** JSON-LD — RealEstateAgent (organisation Tivela). */
export function realEstateAgentJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'RealEstateAgent',
    name: SITE.name,
    url: absoluteUrl(),
    description: SITE.tagline.fr,
    areaServed: ['Casablanca', 'Marrakech', 'Tangier', 'Dubai'],
    knowsLanguage: ['fr', 'en', 'ar'],
    ...(SITE.contactEmail ? { email: SITE.contactEmail } : {}),
    ...(SITE.contactPhone ? { telephone: SITE.contactPhone } : {})
  };
}

/** JSON-LD — Residence + Offer pour une fiche programme. */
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

/** JSON-LD — FAQPage. */
export function faqJsonLd(items: { question: string; answer: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer }
    }))
  };
}

/** JSON-LD — BreadcrumbList. */
export function breadcrumbJsonLd(items: { name: string; url: string }[]) {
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
