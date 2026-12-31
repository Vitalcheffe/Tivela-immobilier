import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { getMarketZones } from '@/lib/data';
import { HUB_CITIES, zonesForCity } from '@/lib/seo-hubs';
import { buildMetadata, breadcrumbJsonLd, localePath } from '@/lib/seo';
import { JsonLd } from '@/components/ui/JsonLd';
import type { Locale } from '@/i18n/routing';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = (locale === 'en' || locale === 'ar' ? locale : 'fr') as Locale;
  const zones = await getMarketZones();
  return buildMetadata({
    title: loc === 'en' ? 'Buy in Morocco and the UAE — Tivela' : loc === 'ar' ? 'الشراء في المغرب والإمارات — تيڤيلا' : 'Acheter au Maroc et aux Émirats — Tivela',
    description:
      loc === 'en'
        ? 'City hubs built from published zone medians: price per m², yield and neighbourhood guides.'
        : loc === 'ar'
          ? 'محاور مدن مبنية على وسطاء المناطق المنشورة: السعر للمتر والعائد وأدلة الأحياء.'
          : 'Hubs ville construits sur les médianes de zones publiées : prix au m², rendement et guides de quartier.',
    path: '/acheter',
    locale: loc,
    index: zones.length > 0
  });
}

export default async function BuyHubPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const loc = (locale === 'en' || locale === 'ar' ? locale : 'fr') as 'fr' | 'en' | 'ar';
  const zones = await getMarketZones();
  const cities = HUB_CITIES.filter((city) => zonesForCity(zones, city).length > 0);

  return (
    <main className="mx-auto max-w-[1080px] px-4 py-10">
      <JsonLd data={breadcrumbJsonLd([{ name: 'Tivela', url: localePath(loc) }, { name: loc === 'en' ? 'Buy' : 'Acheter', url: localePath(loc, '/acheter') }])} />
      <h1 className="font-display text-4xl tracking-tight">{loc === 'en' ? 'Where to buy' : loc === 'ar' ? 'أين تشتري' : 'Où acheter'}</h1>
      <p className="mt-3 max-w-2xl text-sm leading-7 text-[#5C5852]">
        {loc === 'en'
          ? 'Only cities with published zone medians are listed. Prices stay indicative.'
          : 'Seules les villes avec des médianes de zone publiées sont listées. Les prix restent indicatifs.'}
      </p>
      <ul className="mt-8 grid gap-3 md:grid-cols-2">
        {cities.map((city) => (
          <li key={city}>
            <Link href={`/acheter/${city}`} className="block rounded-[24px] border border-[#E7E3DC] bg-white px-5 py-4 font-semibold capitalize">
              {city}
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
