import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { DiasporaJourney } from '@/components/diaspora/DiasporaJourney';
import { diasporaZonesFromMedians } from '@/lib/diaspora/zones';
import { DIASPORA_STEPS, type DiasporaLocale } from '@/lib/diaspora/protocol';
import { getMarketZones, toZoneMedian } from '@/lib/data';
import { JsonLd } from '@/components/ui/JsonLd';
import { breadcrumbJsonLd, buildMetadata, localePath } from '@/lib/seo';
import { routing, type Locale } from '@/i18n/routing';

const META = {
  fr: {
    title: 'Acheter depuis l’étranger — protocole diaspora | Tivela',
    description:
      'Sept étapes pour un Marocain résidant à l’étranger ou un résident des EAU : budget, zone publiée, coût réel, titre, procuration, signature, après l’achat.'
  },
  en: {
    title: 'Buying from abroad — diaspora protocol | Tivela',
    description:
      'Seven steps for a Moroccan living abroad or a UAE resident: budget, published zone, true cost, title, power of attorney, signing, after purchase.'
  },
  ar: {
    title: 'الشراء من الخارج — مسار الجالية | تيڤيلا',
    description:
      'سبع مراحل لمغربي مقيم بالخارج أو لمقيم في الإمارات: الميزانية، المنطقة المنشورة، التكلفة الحقيقية، الرسم، الوكالة، التوقيع، ما بعد الشراء.'
  }
} as const;

export const revalidate = 600;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

function asLocale(locale: string): DiasporaLocale {
  return locale === 'en' || locale === 'ar' ? locale : 'fr';
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = asLocale(locale);
  const { findUniversePage } = await import('@/lib/search-universe/catalog');
  const { universeMetadataFor } = await import('@/lib/search-universe/resolve');
  if (findUniversePage(locale, '/diaspora')) return universeMetadataFor(locale, '/diaspora');
  return buildMetadata({
    title: META[loc].title,
    description: META[loc].description,
    path: '/diaspora',
    locale: loc as Locale
  });
}

export default async function DiasporaPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const loc = asLocale(locale);
  setRequestLocale(loc);
  const zones = diasporaZonesFromMedians((await getMarketZones()).map(toZoneMedian));
  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: 'Tivela', url: localePath(loc) },
            { name: DIASPORA_STEPS[0]!.title[loc], url: localePath(loc, '/diaspora') }
          ])
        ]}
      />
      <DiasporaJourney locale={loc} zones={zones} />
    </>
  );
}
