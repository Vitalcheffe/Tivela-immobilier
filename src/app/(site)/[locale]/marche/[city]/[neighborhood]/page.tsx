import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { PropertyCard } from '@/components/collection/PropertyCard';
import { getNeighborhoods, getProperties } from '@/lib/data';
import { buildMetadata, breadcrumbJsonLd, realEstateAgentJsonLd } from '@/lib/seo';
import { JsonLd } from '@/components/ui/JsonLd';
import type { Locale } from '@/i18n/routing';

const HOOD_COVERS: Record<string, string> = {
  'anfa-prestige': '/media/editorial/villa-white-deck.jpg',
  'bouskoura-golf': '/media/editorial/villa-timber-garden.jpg',
  'dar-bouazza-ocean': '/media/editorial/villa-pool-terrace.jpg',
  californie: '/media/editorial/villa-glass-dusk.jpg',
  palmeraie: '/media/editorial/morocco-riad.jpg',
  hivernage: '/media/editorial/morocco-palmeraie.jpg',
  malabata: '/media/editorial/villa-pool-deck.jpg',
  'palm-jumeirah': '/media/editorial/dubai-palm.jpg',
  'downtown-dubai': '/media/editorial/dubai-burj.jpg',
  'dubai-hills': '/media/editorial/villa-forest.jpg',
  'dubai-marina': '/media/editorial/dubai-skyline.jpg',
  'creek-harbour': '/media/editorial/dubai-burj-arab.jpg',
  'business-bay': '/media/editorial/dubai-burj.jpg'
};

export function generateStaticParams() {
  return ['fr', 'en', 'ar'].flatMap((locale) =>
    [
      ['casablanca', 'anfa-prestige'], ['casablanca', 'bouskoura-golf'], ['casablanca', 'dar-bouazza-ocean'], ['casablanca', 'californie'],
      ['marrakech', 'palmeraie'], ['marrakech', 'hivernage'], ['tanger', 'malabata'],
      ['dubai', 'palm-jumeirah'], ['dubai', 'downtown-dubai'], ['dubai', 'dubai-hills'], ['dubai', 'dubai-marina'], ['dubai', 'creek-harbour'], ['dubai', 'business-bay']
    ].map(([city, neighborhood]) => ({ locale, city, neighborhood }))
  );
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: string; city: string; neighborhood: string }>;
}): Promise<Metadata> {
  const { locale, city, neighborhood } = await params;
  const hoods = await getNeighborhoods();
  const n = hoods.find((x) => x.city === city && x.slug === neighborhood);
  if (!n) return {};
  const name = locale === 'ar' ? n.name_ar : locale === 'en' ? n.name_en : n.name_fr;
  const cityName = locale === 'ar' ? n.city_label_ar : locale === 'en' ? n.city_label_en : n.city_label_fr;
  return buildMetadata({
    title: `${name} — ${cityName} | Tivela Immobilier`,
    description: (locale === 'ar' ? n.description_ar : locale === 'en' ? n.description_en : n.description_fr).slice(0, 155),
    path: `/marche/${city}/${neighborhood}`,
    locale: locale as Locale,
    ogImage: HOOD_COVERS[neighborhood]
  });
}

export default async function NeighborhoodPage({
  params
}: {
  params: Promise<{ locale: string; city: string; neighborhood: string }>;
}) {
  const { locale, city, neighborhood } = await params;
  setRequestLocale(locale as Locale);
  const loc = locale as 'fr' | 'en' | 'ar';
  const [hoods, allProps] = await Promise.all([getNeighborhoods(), getProperties()]);
  const n = hoods.find((x) => x.city === city && x.slug === neighborhood);
  if (!n) notFound();
  const t = await getTranslations({ locale, namespace: 'market' });
  const name = loc === 'ar' ? n.name_ar : loc === 'en' ? n.name_en : n.name_fr;
  const cityName = loc === 'ar' ? n.city_label_ar : loc === 'en' ? n.city_label_en : n.city_label_fr;
  const description = loc === 'ar' ? n.description_ar : loc === 'en' ? n.description_en : n.description_fr;
  const highlights = loc === 'ar' ? n.highlights_ar : loc === 'en' ? n.highlights_en : n.highlights_fr;
  const props = allProps.filter((p) => p.neighborhood_slug === n.slug);

  return (
    <>
      <JsonLd
        data={[
          realEstateAgentJsonLd(),
          breadcrumbJsonLd([
            { name: 'Tivela', url: `/${locale}` },
            { name: t('title'), url: `/${locale}/marche` },
            { name: `${name} — ${cityName}`, url: `/${locale}/marche/${city}/${neighborhood}` }
          ])
        ]}
      />

      <header className="relative h-[42vh] min-h-[280px] flex items-end overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={HOOD_COVERS[neighborhood] ?? '/media/editorial/villa-pool-white.jpg'} alt={name} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/75 to-ink/20" />
        <div className="relative max-w-site mx-auto px-4 md:px-6 pb-8 w-full text-white">
          <p className="text-sm font-semibold text-white/80">{cityName}</p>
          <h1 className="font-display text-4xl font-bold mt-1">{name}</h1>
          <div className="mt-4 flex flex-wrap gap-2 text-sm">
            <span className="px-3 py-1.5 rounded-lg bg-white/15">{t('hood_price')} {n.avg_price.toLocaleString()} {n.price_unit === 'mad_sqm' ? 'MAD/m²' : 'AED/sqft'}</span>
            <span className="px-3 py-1.5 rounded-lg bg-white/15">{t('hood_yield')} {n.avg_yield.toFixed(1)}%</span>
          </div>
        </div>
      </header>

      <div className="max-w-site mx-auto px-4 md:px-6 py-12">
        <p className="text-[16px] leading-7 text-ink/80 max-w-3xl">{description}</p>
        <ul className="mt-6 grid sm:grid-cols-2 gap-2">
          {highlights.map((h) => (
            <li key={h} className="text-sm text-ink/80">• {h}</li>
          ))}
        </ul>

        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold mb-6">{t('see_properties')}</h2>
          {props.length > 0 ? (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {props.map((p) => (
                <PropertyCard key={p.id} property={p} />
              ))}
            </div>
          ) : (
            <div className="card p-8 text-center">
              <p className="text-sm text-muted">{t('no_properties')}</p>
              <Link href="/contact" className="btn-primary mt-5">{t('explore_hoods')}</Link>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
