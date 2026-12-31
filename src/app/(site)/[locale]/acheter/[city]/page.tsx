import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { HubPage } from '@/components/seo/HubPage';
import { JsonLd } from '@/components/ui/JsonLd';
import { getMarketZones } from '@/lib/data';
import { cityMedian, hubIndexable, isHubCity, zonesForCity } from '@/lib/seo-hubs';
import { placeCountry, placeLabel } from '@/lib/place-labels';
import { breadcrumbJsonLd, buildFaqJsonLd, buildMetadata, localePath } from '@/lib/seo';
import type { Locale } from '@/i18n/routing';

function cityLabel(city: string, locale: string) {
  return placeLabel(city, locale);
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; city: string }> }): Promise<Metadata> {
  const { locale, city } = await params;
  const loc = (locale === 'en' || locale === 'ar' ? locale : 'fr') as Locale;
  if (!isHubCity(city)) notFound();
  const zones = zonesForCity(await getMarketZones(), city);
  if (!hubIndexable(zones)) notFound();
  const label = cityLabel(city, loc);
  return buildMetadata({
    title: loc === 'en' ? `Buy in ${label} — prices and yields | Tivela` : loc === 'ar' ? `الشراء في ${label} — الأسعار والعوائد | تيڤيلا` : `Acheter à ${label} — prix et rendements | Tivela`,
    description:
      loc === 'en'
        ? `Published neighbourhood medians in ${label}: price per m², gross yield and links to zone guides.`
        : loc === 'ar'
          ? `وسطاء أحياء منشورة في ${label}: السعر للمتر والعائد الإجمالي وروابط أدلة المناطق.`
          : `Médianes de quartiers publiées à ${label} : prix au m², rendement brut et liens vers les guides de zone.`,
    path: `/acheter/${city}`,
    locale: loc
  });
}

export default async function CityBuyPage({ params }: { params: Promise<{ locale: string; city: string }> }) {
  const { locale, city } = await params;
  if (!isHubCity(city)) notFound();
  setRequestLocale(locale);
  const loc = (locale === 'en' || locale === 'ar' ? locale : 'fr') as 'fr' | 'en' | 'ar';
  const zones = zonesForCity(await getMarketZones(), city);
  if (!hubIndexable(zones)) notFound();
  const label = cityLabel(city, loc);
  const stats = cityMedian(zones);
  const faqs = [
    {
      q: loc === 'en' ? `What is the median price in ${label}?` : loc === 'ar' ? `ما السعر الوسيط في ${label}؟` : `Quel est le prix médian à ${label} ?`,
      a:
        loc === 'en'
          ? `Across ${zones.length} published zones, the average of medians is ${stats?.price ?? '—'} ${stats?.currency ?? ''} per m². Figures are indicative.`
          : loc === 'ar'
            ? `عبر ${zones.length} مناطق منشورة، يبلغ متوسط الوسيطات ${stats?.price ?? '—'} ${stats?.currency ?? ''} للمتر المربع. أرقام استرشادية.`
            : `Sur ${zones.length} zones publiées, la moyenne des médianes est de ${stats?.price ?? '—'} ${stats?.currency ?? ''} par m². Chiffres indicatifs.`
    },
    {
      q: loc === 'en' ? 'Are these prices contractual?' : loc === 'ar' ? 'هل هذه الأسعار ملزمة تعاقديًا؟' : 'Ces prix sont-ils contractuels ?',
      a: loc === 'en' ? 'No. They are market readings, not an offer or a valuation.' : loc === 'ar' ? 'لا. هي قراءات سوق، وليست عرضًا ولا تقييمًا عقاريًا.' : 'Non. Ce sont des lectures de marché, pas une offre ni une expertise.'
    }
  ];

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: 'Tivela', url: localePath(loc) },
            { name: loc === 'en' ? 'Buy' : 'Acheter', url: localePath(loc, '/acheter') },
            { name: label, url: localePath(loc, `/acheter/${city}`) }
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
        eyebrow={loc === 'en' ? 'City hub' : 'Hub ville'}
        title={loc === 'en' ? `Buy in ${label}` : loc === 'ar' ? `الشراء في ${label}` : `Acheter à ${label}`}
        lead={
          loc === 'en'
            ? `${label} is covered by ${zones.length} published zones. Compare price per m² and gross yield, then open a neighbourhood guide.`
            : loc === 'ar'
              ? `يغطي ${label} عدد ${zones.length} من المناطق المنشورة. قارن سعر المتر المربع والعائد الإجمالي ثم افتح دليل الحي.`
              : `${label} est couverte par ${zones.length} zones publiées. Comparez le prix au m² et le rendement brut, puis ouvrez un guide de quartier.`
        }
        zones={zones}
        faqs={faqs}
        links={[
          { href: `/acheter/${city}/appartement`, label: loc === 'en' ? 'Apartments' : 'Appartements' },
          { href: `/acheter/${city}/villa`, label: 'Villas' },
          { href: `/off-plan/${city}`, label: 'Off-plan' },
          { href: '/guides', label: 'Guides' },
          { href: '/marche', label: loc === 'en' ? 'Market' : 'Marché' }
        ]}
      />
    </>
  );
}
