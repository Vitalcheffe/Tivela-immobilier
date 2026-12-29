import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { Reveal } from '@/components/providers/Reveal';
import { PropertyCard } from '@/components/collection/PropertyCard';
import { getNeighborhoods, getProperties } from '@/lib/data';
import { buildMetadata, breadcrumbJsonLd, realEstateAgentJsonLd } from '@/lib/seo';
import { JsonLd } from '@/components/ui/JsonLd';
import type { Locale } from '@/i18n/routing';

const HOOD_COVERS: Record<string, string> = {
  'anfa-prestige': '/media/library/morocco-06.jpg',
  'bouskoura-golf': '/media/library/golf-01.jpg',
  'dar-bouazza-ocean': '/media/library/pool-02.jpg',
  californie: '/media/library/facade-05.jpg',
  palmeraie: '/media/library/morocco-01.jpg',
  hivernage: '/media/library/riad-02.jpg',
  malabata: '/media/library/pool-06.jpg',
  'palm-jumeirah': '/media/library/villa-03.jpg',
  'downtown-dubai': '/media/library/dubai-03.jpg',
  'dubai-hills': '/media/library/golf-03.jpg',
  'dubai-marina': '/media/library/marina-02.jpg',
  'creek-harbour': '/media/library/dubai-04.jpg',
  'business-bay': '/media/library/penthouse-06.jpg'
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

      {/* Hero quartier */}
      <header className="relative -mt-16 md:-mt-[74px] h-[62vh] min-h-[440px] flex items-end overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={HOOD_COVERS[neighborhood] ?? '/media/library/facade-01.jpg'}
          alt={name}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-obsidian/50 via-obsidian/30 to-obsidian" />
        <div className="relative max-w-editorial mx-auto px-5 md:px-8 pb-10 w-full">
          <p className="eyebrow text-brass mb-3">{cityName} · {n.country === 'MA' ? 'Maroc' : 'Dubaï'}</p>
          <h1 className="font-display text-4xl md:text-6xl font-medium text-alabaster">{name}</h1>
          <div className="mt-5 flex flex-wrap gap-3">
            <span className="px-3.5 py-2 rounded-[2px] bg-obsidian/60 backdrop-blur border border-limestone/15 text-[12.5px] text-alabaster/85 tabular-nums">
              {t('hood_price')} {new Intl.NumberFormat(loc === 'ar' ? 'ar-MA-u-nu-latn' : loc).format(n.avg_price)} {n.price_unit === 'mad_sqm' ? 'MAD/m²' : 'AED/sqft'}
            </span>
            <span className="px-3.5 py-2 rounded-[2px] bg-obsidian/60 backdrop-blur border border-limestone/15 text-[12.5px] text-alabaster/85 tabular-nums">
              {t('hood_yield')} {n.avg_yield.toFixed(1)}%
            </span>
          </div>
        </div>
      </header>

      <div className="max-w-editorial mx-auto px-5 md:px-8 py-14 md:py-20">
        <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr] items-start">
          <Reveal>
            <p className="text-[16px] leading-[1.9] text-alabaster/80">{description}</p>
            <ul className="mt-8 grid sm:grid-cols-2 gap-3">
              {highlights.map((h) => (
                <li key={h} className="flex items-center gap-3 text-[13.5px] text-alabaster/70">
                  <span className="w-1.5 h-1.5 rounded-full bg-brass shrink-0" />
                  {h}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="rounded-[4px] border border-limestone/12 bg-charcoal p-6">
              <p className="font-display text-xl text-alabaster mb-2">{cityName}</p>
              <p className="text-[12px] text-slate leading-relaxed">
                {n.lat.toFixed(3)}, {n.lng.toFixed(3)} — WGS 84
              </p>
              <div className="mt-5 pt-5 border-t border-limestone/10 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] text-slate uppercase tracking-[0.14em]">{t('source')} BAM/DLD</span>
                  <span className="text-[11px] text-slate/70">{t('period')} 2025</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[12px] text-slate uppercase tracking-[0.14em]">{t('indicators')}</span>
                  <span className="text-[11px] text-brass tabular-nums">{n.avg_yield.toFixed(1)}% · {new Intl.NumberFormat('en').format(n.avg_price)}</span>
                </div>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Biens du quartier */}
        <section className="mt-16 md:mt-20">
          <div className="flex items-center gap-3 mb-8">
            <h2 className="font-display text-2xl md:text-3xl text-alabaster">{t('see_properties')}</h2>
            <span className="h-px flex-1 bg-limestone/10" />
          </div>
          {props.length > 0 ? (
            <div className="grid gap-6 md:gap-8 md:grid-cols-2 lg:grid-cols-3">
              {props.map((p, i) => (
                <Reveal key={p.id} delay={i * 0.06}>
                  <PropertyCard property={p} />
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="rounded-[4px] border border-limestone/12 bg-charcoal p-10 text-center">
              <p className="text-[14.5px] text-alabaster/70">{t('no_properties')}</p>
              <Link href="/contact" className="btn-ghost-dark mt-6">{t('explore_hoods')} →</Link>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
