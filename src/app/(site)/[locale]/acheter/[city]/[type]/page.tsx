import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { HubPage } from '@/components/seo/HubPage';
import { JsonLd } from '@/components/ui/JsonLd';
import { getMarketZones } from '@/lib/data';
import { hubIndexable, isHubCity, isHubType, zonesForCity, zonesForType } from '@/lib/seo-hubs';
import { breadcrumbJsonLd, buildMetadata, localePath } from '@/lib/seo';
import type { Locale } from '@/i18n/routing';

const TYPE_LABEL = {
  appartement: { fr: 'appartement', en: 'apartment', ar: 'شقة' },
  villa: { fr: 'villa', en: 'villa', ar: 'فيلا' },
  terrain: { fr: 'terrain', en: 'land', ar: 'أرض' },
  'off-plan': { fr: 'off-plan', en: 'off-plan', ar: 'على الخارطة' }
} as const;

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: string; city: string; type: string }>;
}): Promise<Metadata> {
  const { locale, city, type } = await params;
  const loc = (locale === 'en' || locale === 'ar' ? locale : 'fr') as Locale;
  if (!isHubCity(city) || !isHubType(type)) return { title: 'Tivela', robots: { index: false, follow: true } };
  const zones = zonesForType(zonesForCity(await getMarketZones(), city), type);
  const label = TYPE_LABEL[type][loc];
  return buildMetadata({
    title: loc === 'en' ? `${label} in ${city} | Tivela` : loc === 'ar' ? `${label} في ${city} | تيڤيلا` : `${label} ${city} | Tivela`,
    description:
      loc === 'en'
        ? `Published ${label} zones in ${city}, with median price per m² and gross yield.`
        : `Zones ${label} publiées à ${city}, avec prix médian au m² et rendement brut.`,
    path: `/acheter/${city}/${type}`,
    locale: loc,
    index: hubIndexable(zones)
  });
}

export default async function TypeCityPage({
  params
}: {
  params: Promise<{ locale: string; city: string; type: string }>;
}) {
  const { locale, city, type } = await params;
  if (!isHubCity(city) || !isHubType(type)) notFound();
  setRequestLocale(locale);
  const loc = (locale === 'en' || locale === 'ar' ? locale : 'fr') as 'fr' | 'en' | 'ar';
  const zones = zonesForType(zonesForCity(await getMarketZones(), city), type);
  if (!hubIndexable(zones)) notFound();
  const label = TYPE_LABEL[type][loc];

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Tivela', url: localePath(loc) },
          { name: city, url: localePath(loc, `/acheter/${city}`) },
          { name: label, url: localePath(loc, `/acheter/${city}/${type}`) }
        ])}
      />
      <HubPage
        locale={loc}
        eyebrow={city}
        title={loc === 'en' ? `${label} in ${city}` : loc === 'ar' ? `${label} في ${city}` : `${label} à ${city}`}
        lead={
          loc === 'en'
            ? `${zones.length} published zones match this property type. Medians are indicative.`
            : loc === 'ar'
              ? `${zones.length} من المناطق المنشورة تناسب هذا النوع من العقارات. الوسيطات استرشادية.`
              : `${zones.length} zones publiées correspondent à ce type de bien. Les médianes sont indicatives.`
        }
        zones={zones}
        faqs={[
          {
            q: loc === 'en' ? 'Why is a zone missing?' : loc === 'ar' ? 'لماذا تفتقد منطقة ما؟' : 'Pourquoi une zone manque-t-elle ?',
            a:
              loc === 'en'
                ? 'A type page only lists zones whose published asset class matches. Empty combinations are not indexed.'
                : loc === 'ar'
                  ? 'لا تعرض صفحة النوع إلا المناطق التي تناسب فئتها العقارية المنشورة. التركيبات الفارغة غير مفهرسة.'
                  : 'Une page type ne liste que les zones dont la classe publiée correspond. Les combinaisons vides ne sont pas indexées.'
          }
        ]}
        links={[
          { href: `/acheter/${city}`, label: city },
          { href: '/collection', label: 'Collection' },
          { href: '/guides/frais-notaire-maroc-eviter-pieges', label: loc === 'en' ? 'Buying costs' : 'Frais d’achat' }
        ]}
      />
    </>
  );
}
