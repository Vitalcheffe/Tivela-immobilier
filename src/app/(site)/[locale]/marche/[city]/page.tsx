import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { HubPage } from '@/components/seo/HubPage';
import { JsonLd } from '@/components/ui/JsonLd';
import { getMarketZones } from '@/lib/data';
import { cityMedian, hubIndexable, isHubCity, zonesForCity } from '@/lib/seo-hubs';
import { placeCountry, placeLabel } from '@/lib/place-labels';
import { CoverageRequest } from '@/components/seo/CoverageRequest';
import { breadcrumbJsonLd, buildFaqJsonLd, buildMetadata, localePath } from '@/lib/seo';
import type { Locale } from '@/i18n/routing';

/* Page « prix immobilier {ville} » : médianes publiées de tous les quartiers d'une ville.
   Données réelles uniquement : la page n'existe que si la ville a des zones publiées avec un prix. */

type Copy = {
  eyebrow: string;
  title: (city: string) => string;
  lead: (city: string, count: number, price: string, currency: string) => string;
  metaTitle: (city: string) => string;
  metaDescription: (city: string, count: number) => string;
  faqPriceQ: (city: string) => string;
  faqPriceA: (city: string, count: number, price: string, currency: string) => string;
  faqOfferQ: string;
  faqOfferA: string;
  links: { href: string; label: string }[];
};

const COPY: Record<'fr' | 'en' | 'ar', Copy> = {
  fr: {
    eyebrow: 'Marché',
    title: (city) => `Prix immobilier à ${city}`,
    lead: (city, count, price, currency) =>
      `Médianes publiées au m² sur ${count} quartiers à ${city} : prix, rendement brut et guides de quartier. Moyenne des médianes : ${price} ${currency}/m², à titre indicatif.`,
    metaTitle: (city) => `Prix immobilier à ${city} — prix au m² par quartier | Tivela`,
    metaDescription: (city, count) => `Prix au m² et rendement brut par quartier à ${city} : ${count} médianes publiées, tendance et guides de zone. Estimations Tivela.`,
    faqPriceQ: (city) => `Quel est le prix au m² à ${city} ?`,
    faqPriceA: (city, count, price, currency) =>
      `Sur ${count} quartiers publiés, la moyenne des médianes est de ${price} ${currency} par m². Les écarts entre quartiers sont importants : ouvrez chaque guide pour la médiane exacte. Chiffres indicatifs.`,
    faqOfferQ: 'Ces prix sont-ils des offres ?',
    faqOfferA: 'Non. Ce sont des lectures de marché estimées par Tivela, pas une annonce, une offre ni une expertise.',
    links: [
      { href: '/marche/comparer', label: 'Comparer deux quartiers' },
      { href: '/rapport-marche', label: 'Rapport mensuel' },
      { href: '/estimation', label: 'Estimer un bien' },
      { href: '/acheter', label: 'Acheter' },
      { href: '/guides', label: 'Guides' }
    ]
  },
  en: {
    eyebrow: 'Market',
    title: (city) => `Property prices in ${city}`,
    lead: (city, count, price, currency) =>
      `Published price-per-m² medians across ${count} neighbourhoods in ${city}: prices, gross yield and area guides. Average of medians: ${price} ${currency}/m², indicative.`,
    metaTitle: (city) => `Property prices in ${city} — price per m² by area | Tivela`,
    metaDescription: (city, count) => `Price per m² and gross yield by neighbourhood in ${city}: ${count} published medians, trends and area guides. Tivela estimates.`,
    faqPriceQ: (city) => `What is the price per m² in ${city}?`,
    faqPriceA: (city, count, price, currency) =>
      `Across ${count} published neighbourhoods, the average of medians is ${price} ${currency} per m². Areas differ widely: open each guide for the exact median. Indicative figures.`,
    faqOfferQ: 'Are these prices offers?',
    faqOfferA: 'No. They are Tivela market estimates, not a listing, an offer or a valuation.',
    links: [
      { href: '/marche/comparer', label: 'Compare two areas' },
      { href: '/rapport-marche', label: 'Monthly report' },
      { href: '/estimation', label: 'Estimate a property' },
      { href: '/acheter', label: 'Buy' },
      { href: '/guides', label: 'Guides' }
    ]
  },
  ar: {
    eyebrow: 'السوق',
    title: (city) => `أسعار العقارات في ${city}`,
    lead: (city, count, price, currency) =>
      `متوسطات الأسعار المنشورة للمتر المربع في ${count} حيًّا في ${city}: السعر والعائد الإجمالي وأدلة الأحياء. متوسط الوسيطات ${price} ${currency} للمتر المربع، بشكل استرشادي.`,
    metaTitle: (city) => `أسعار العقارات في ${city} — سعر المتر المربع حيًّا بحي | تيڤيلا`,
    metaDescription: (city, count) => `سعر المتر المربع والعائد الإجمالي حيًّا بحي في ${city}: ${count} وسيطًا منشورًا مع الاتجاهات وأدلة المناطق. تقديرات تيڤيلا.`,
    faqPriceQ: (city) => `ما سعر المتر المربع في ${city}؟`,
    faqPriceA: (city, count, price, currency) =>
      `عبر ${count} حيًّا منشورًا، يبلغ متوسط الوسيطات ${price} ${currency} للمتر المربع. تختلف الأحياء كثيرًا: افتح دليل كل حي لمعرفة الوسيط الدقيق. أرقام استرشادية.`,
    faqOfferQ: 'هل هذه الأسعار عروضًا؟',
    faqOfferA: 'لا. هي قراءات سوق قدّرتها تيڤيلا، وليست إعلانًا ولا عرضًا ولا تقييمًا عقاريًا.',
    links: [
      { href: '/marche/comparer', label: 'مقارنة حيّين' },
      { href: '/rapport-marche', label: 'التقرير الشهري' },
      { href: '/estimation', label: 'تقدير عقار' },
      { href: '/acheter', label: 'شراء' },
      { href: '/guides', label: 'الأدلة' }
    ]
  }
};

function cityLabelOf(zone: { city: string; city_label_fr: string | null; city_label_en: string | null; city_label_ar: string | null } | undefined, locale: 'fr' | 'en' | 'ar'): string {
  if (!zone) return '';
  const label = locale === 'ar' ? zone.city_label_ar : locale === 'en' ? zone.city_label_en : zone.city_label_fr;
  return label ?? zone.city;
}

function numberIn(value: number, locale: 'fr' | 'en' | 'ar'): string {
  return value.toLocaleString(locale === 'ar' ? 'ar-MA' : locale === 'en' ? 'en-GB' : 'fr-FR');
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; city: string }> }): Promise<Metadata> {
  const { locale, city } = await params;
  const loc = (locale === 'en' || locale === 'ar' ? locale : 'fr') as Locale;
  if (!isHubCity(city)) notFound();
  const zones = zonesForCity(await getMarketZones(), city);
  const label = cityLabelOf(zones[0], loc) || placeLabel(city, loc);
  const copy = COPY[loc];
  if (!hubIndexable(zones)) {
    return buildMetadata({
      title: loc === 'en' ? `${label} coverage — Tivela` : loc === 'ar' ? `تغطية ${label} — تيڤيلا` : `Couverture ${label} — Tivela`,
      description:
        loc === 'en'
          ? `${label} is a tracked Morocco–UAE place. No published median yet. Request an alert.`
          : loc === 'ar'
            ? `${label} مكان متابَع بين المغرب والإمارات. لا وسيط منشور بعد. اطلب تنبيهاً.`
            : `${label} est une place suivie du corridor Maroc ↔ Émirats. Aucune médiane publiée pour l’instant. Demandez une alerte.`,
      path: `/marche/${city}`,
      locale: loc,
      index: false
    });
  }
  return buildMetadata({
    title: copy.metaTitle(label),
    description: copy.metaDescription(label, zones.length),
    path: `/marche/${city}`,
    locale: loc
  });
}

export default async function CityMarketPage({ params }: { params: Promise<{ locale: string; city: string }> }) {
  const { locale, city } = await params;
  if (!isHubCity(city)) notFound();
  setRequestLocale(locale);
  const loc = (locale === 'en' || locale === 'ar' ? locale : 'fr') as 'fr' | 'en' | 'ar';
  const zones = zonesForCity(await getMarketZones(), city);
  if (!hubIndexable(zones)) return <CoverageRequest locale={loc} city={city} />;
  const copy = COPY[loc];
  const label = cityLabelOf(zones[0], loc) || placeLabel(city, loc);
  const stats = cityMedian(zones);
  const price = stats ? numberIn(stats.price, loc) : '—';
  const currency = stats?.currency ?? 'MAD';
  const faqs = [
    { q: copy.faqPriceQ(label), a: copy.faqPriceA(label, zones.length, price, currency) },
    { q: copy.faqOfferQ, a: copy.faqOfferA }
  ];

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: 'Tivela', url: localePath(loc) },
            { name: loc === 'en' ? 'Market' : loc === 'ar' ? 'السوق' : 'Marché', url: localePath(loc, '/marche') },
            { name: label, url: localePath(loc, `/marche/${city}`) }
          ]),
          buildFaqJsonLd(faqs.map((faq) => ({ question: faq.q, answer: faq.a }))),
          {
            '@context': 'https://schema.org',
            '@type': 'Place',
            name: label,
            address: { '@type': 'PostalAddress', addressLocality: label, addressCountry: placeCountry(city) }
          }
        ]}
      />
      <HubPage
        locale={loc}
        eyebrow={copy.eyebrow}
        title={copy.title(label)}
        lead={copy.lead(label, zones.length, price, currency)}
        zones={zones}
        faqs={faqs}
        links={copy.links}
      />
    </>
  );
}
