import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { HubPage } from '@/components/seo/HubPage';
import { JsonLd } from '@/components/ui/JsonLd';
import { getMarketZones, toZoneMedian } from '@/lib/data';
import { BUYER_PROFILES, hubIndexable, isBuyerProfile } from '@/lib/seo-hubs';
import { MreExperience } from '@/components/arguments/MreExperience';
import { TrueCostReceipt } from '@/components/arguments/TrueCostReceipt';
import { GoldenVisaMeter } from '@/components/arguments/GoldenVisaMeter';
import { breadcrumbJsonLd, buildFaqJsonLd, buildMetadata, localePath } from '@/lib/seo';
import type { Locale } from '@/i18n/routing';
import { findUniversePage, universePages } from '@/lib/search-universe/catalog';
import { withArabicAlternate } from '@/lib/search-universe/metadata';
import { UniverseRoute, universeMetadataFor } from '@/lib/search-universe/resolve';

const COPY = {
  mre: {
    fr: {
      title: 'Acheter au Maroc quand on est MRE',
      lead: 'Les Marocains résidant à l’étranger lisent le prix au m², le rendement et les frais avant de bloquer un bien. Les médianes ci-dessous viennent des zones publiées.'
    },
    en: {
      title: 'Buying in Morocco as an MRE',
      lead: 'Moroccans living abroad compare price per m², yield and fees before reserving a home. The medians below come from published zones.'
    },
    ar: {
      title: 'الشراء في المغرب للمغاربة المقيمين بالخارج',
      lead: 'يقارن المغاربة المقيمون بالخارج سعر المتر والعائد والرسوم قبل حجز عقار. المتوسطات أدناه من المناطق المنشورة.'
    }
  },
  'investisseur-etranger': {
    fr: {
      title: 'Investir dans l’immobilier au Maroc en tant qu’étranger',
      lead: 'Un acheteur étranger vérifie le titre, les frais d’acquisition et la liquidité de la zone. Cette page s’appuie uniquement sur les médianes publiées.'
    },
    en: {
      title: 'Foreign buyer investing in Moroccan property',
      lead: 'A foreign buyer checks title, acquisition fees and zone liquidity. This page uses published medians only.'
    },
    ar: {
      title: 'استثمار عقاري في المغرب لمشتر أجنبي',
      lead: 'يتحقق المشتري الأجنبي من الرسم والرسوم وسيولة المنطقة. تعتمد هذه الصفحة على المتوسطات المنشورة فقط.'
    }
  },
  'golden-visa': {
    fr: {
      title: 'Golden Visa et achat à Dubaï',
      lead: 'Le seuil de résidence est une règle publique, pas une promesse Tivela. Les médianes ci-dessous concernent les zones publiées de Dubaï.'
    },
    en: {
      title: 'Golden Visa and buying in Dubai',
      lead: 'The residency threshold is a public rule, not a Tivela promise. Medians below cover published Dubai zones.'
    },
    ar: {
      title: 'الإقامة الذهبية والشراء في دبي',
      lead: 'عتبة الإقامة قاعدة عامة وليست وعداً من تيڤيلا. المتوسطات أدناه تخص مناطق دبي المنشورة.'
    }
  }
} as const;

export function generateStaticParams() {
  return [
    ...['fr', 'en', 'ar'].flatMap((locale) => BUYER_PROFILES.map((slug) => ({ locale, slug }))),
    ...universePages()
      .filter((page) => page.slug.startsWith('/fr/profils/'))
      .map((page) => ({ locale: 'fr', slug: page.slug.split('/')[3] }))
  ];
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params;
  const loc = (locale === 'en' || locale === 'ar' ? locale : 'fr') as Locale;
  if (findUniversePage(locale, `/profils/${slug}`)) {
    const metadata = await universeMetadataFor(locale, `/profils/${slug}`);
    return isBuyerProfile(slug) ? withArabicAlternate(metadata, `/ar/profils/${slug}`) : metadata;
  }
  if (!isBuyerProfile(slug)) notFound();
  const zones = await getMarketZones();
  const scoped = slug === 'golden-visa' ? zones.filter((zone) => zone.city === 'dubai') : zones.filter((zone) => zone.country === 'MA');
  if (!hubIndexable(scoped)) notFound();
  return buildMetadata({
    title: `${COPY[slug][loc].title} | Tivela`,
    description: COPY[slug][loc].lead,
    path: `/profils/${slug}`,
    locale: loc
  });
}

export default async function ProfilePage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  if (!isBuyerProfile(slug) && findUniversePage(locale, `/profils/${slug}`)) {
    setRequestLocale(locale);
    return <UniverseRoute locale={locale} path={`/profils/${slug}`} />;
  }
  if (!isBuyerProfile(slug)) notFound();
  setRequestLocale(locale);
  const loc = (locale === 'en' || locale === 'ar' ? locale : 'fr') as 'fr' | 'en' | 'ar';
  const zones = await getMarketZones();
  const scoped = slug === 'golden-visa' ? zones.filter((zone) => zone.city === 'dubai') : zones.filter((zone) => zone.country === 'MA');
  if (!hubIndexable(scoped)) notFound();
  const copy = COPY[slug][loc];
  const faqs = [
    {
      q: loc === 'en' ? 'Does Tivela grant a visa or a loan?' : 'Tivela accorde-t-elle un visa ou un crédit ?',
      a: loc === 'en' ? 'No. Tivela publishes market readings. Visa and credit decisions belong to the competent authorities and banks.' : 'Non. Tivela publie des lectures de marché. Le visa et le crédit relèvent des autorités et des banques.'
    }
  ];

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: 'Tivela', url: localePath(loc) },
            { name: copy.title, url: localePath(loc, `/profils/${slug}`) }
          ]),
          buildFaqJsonLd(faqs.map((faq) => ({ question: faq.q, answer: faq.a })))
        ]}
      />
      {slug === 'mre' ? (
        <MreExperience locale={loc} zones={zones.map(toZoneMedian)} />
      ) : (
        <>
          {slug === 'golden-visa' ? <GoldenVisaMeter locale={loc} /> : <TrueCostReceipt locale={loc} />}
          <HubPage
            locale={loc}
            eyebrow={loc === 'en' ? 'Buyer profile' : 'Profil acheteur'}
            title={copy.title}
            lead={copy.lead}
            zones={scoped.slice(0, 12)}
            faqs={faqs}
            links={[
              { href: '/diaspora', label: loc === 'en' ? 'Buying from abroad' : loc === 'ar' ? 'الشراء من الخارج' : 'Acheter depuis l’étranger' },
              { href: '/acheter', label: loc === 'en' ? 'City hubs' : 'Hubs ville' },
              { href: '/guides/frais-notaire-maroc-eviter-pieges', label: loc === 'en' ? 'Morocco fees' : 'Frais Maroc' },
              { href: '/guides/golden-visa-eau-2m-aed-dubai-abu-dhabi-rak', label: 'Golden Visa' },
              { href: '/simulateur', label: loc === 'en' ? 'Simulator' : 'Simulateur' },
              { href: '/golden-visa', label: 'Golden Visa' },
              { href: '/investir', label: loc === 'en' ? 'Investor calculator' : loc === 'ar' ? 'حاسبة المستثمر' : 'Calculateur investisseur' }
            ]}
          />
        </>
      )}
    </>
  );
}
