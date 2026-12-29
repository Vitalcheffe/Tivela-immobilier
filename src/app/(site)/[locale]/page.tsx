import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Hero } from '@/components/home/Hero';
import { FeaturedCarousel } from '@/components/home/FeaturedCarousel';
import { BuyMoroccoScene, InvestDubaiScene, OffPlanScene, StudioScene, ConciergeScene, NeighborhoodScene } from '@/components/illustrations/Scenes';
import { RdvSection } from '@/components/home/RdvSection';
import { getFeaturedProperties, getMarketSnapshots, getNeighborhoods, getProperties, isSampleCatalog } from '@/lib/data';
import { listingIntentOf } from '@/lib/property';
import { Link } from '@/i18n/navigation';
import { realEstateAgentJsonLd } from '@/lib/seo';
import { JsonLd } from '@/components/ui/JsonLd';
import { SampleBanner } from '@/components/ui/SampleBanner';
import { ConvertedUnitPrice } from '@/components/ui/ConvertedUnitPrice';
import type { Locale } from '@/i18n/routing';

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations('home');
  const tCommon = await getTranslations('common');
  const loc = locale as 'fr' | 'en' | 'ar';
  const [featured, snapshots, neighborhoods, all] = await Promise.all([
    getFeaturedProperties(),
    getMarketSnapshots(),
    getNeighborhoods(),
    getProperties()
  ]);

  const offPlan = all.filter((p) => listingIntentOf(p) === 'off_plan');
  const dubai = all.filter((p) => p.city === 'dubai');
  const pulse = [
    { city: 'Casablanca', value: snapshots.find((s) => s.id === 'm6') },
    { city: 'Bouskoura', value: { value: 15800, unit: 'MAD/m²' } },
    { city: 'Marrakech', value: snapshots.find((s) => s.id === 'm10') },
    { city: 'Dubai', value: snapshots.find((s) => s.id === 'm1') }
  ];

  return (
    <>
      <JsonLd data={realEstateAgentJsonLd()} />
      <SampleBanner show={isSampleCatalog()} label={tCommon('sampleBanner')} />
      <Hero neighborhoods={neighborhoods} />

      <FeaturedCarousel title={t('exploreTitle')} subtitle={t('exploreSubtitle')} properties={featured} />
      <FeaturedCarousel title={t('offplanTitle')} subtitle={t('offplanSubtitle')} properties={offPlan} />
      <FeaturedCarousel title={t('dubaiTitle')} subtitle={t('dubaiSubtitle')} properties={dubai} />

      <section className="py-12 md:py-16 bg-surface">
        <div className="max-w-site mx-auto px-4 md:px-6">
          <h2 className="font-display text-2xl md:text-3xl font-bold mb-6">{t('servicesTitle')}</h2>
          <div className="grid gap-5 md:grid-cols-3">
            {[
              { href: '/collection?intent=sale', title: t('service_buy'), text: t('service_buy_text'), Scene: BuyMoroccoScene },
              { href: '/collection?city=dubai&intent=off_plan', title: t('service_invest'), text: t('service_invest_text'), Scene: InvestDubaiScene },
              { href: '/studio', title: t('service_studio'), text: t('service_studio_text'), Scene: StudioScene }
            ].map((card) => (
              <Link key={card.href} href={card.href} className="card overflow-hidden hover:shadow-lift transition-shadow">
                <card.Scene className="w-full h-44" />
                <div className="p-5">
                  <h3 className="font-bold text-lg">{card.title}</h3>
                  <p className="mt-2 text-sm text-muted leading-relaxed">{card.text}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 md:py-16">
        <div className="max-w-site mx-auto px-4 md:px-6">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <p className="eyebrow mb-2">{t('pulseEyebrow')}</p>
              <h2 className="font-display text-2xl md:text-3xl font-bold">{t('pulseTitle')}</h2>
            </div>
            <Link href="/marche" className="text-sm font-semibold text-brand">{tCommon('viewAll')}</Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {pulse.map((item) => (
              <div key={item.city} className="card p-5">
                <p className="text-sm text-muted">{item.city}</p>
                <p className="mt-2 text-2xl font-bold tabular-nums">
                  {item.value && 'unit' in item.value ? (
                    <ConvertedUnitPrice
                      amount={Number(item.value.value)}
                      from={item.value.unit.startsWith('AED') ? 'AED' : 'MAD'}
                      suffix={item.value.unit.includes('sqft') ? ' / sqft' : ' / m²'}
                    />
                  ) : (
                    '—'
                  )}
                </p>
                <p className="mt-2 text-[11px] text-muted">{t('pulseNote')}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 md:py-16 bg-surface">
        <div className="max-w-site mx-auto px-4 md:px-6">
          <h2 className="font-display text-2xl md:text-3xl font-bold mb-6">{t('hoodsTitle')}</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {neighborhoods.slice(0, 6).map((n) => (
              <Link key={n.id} href={`/marche/${n.city}/${n.slug}`} className="card p-5 hover:shadow-lift transition-shadow">
                <NeighborhoodScene className="w-full h-28 mb-3" />
                <p className="text-xs text-muted">{loc === 'ar' ? n.city_label_ar : loc === 'en' ? n.city_label_en : n.city_label_fr}</p>
                <h3 className="font-bold text-lg">{loc === 'ar' ? n.name_ar : loc === 'en' ? n.name_en : n.name_fr}</h3>
                <p className="mt-2 text-sm tabular-nums">
                  <ConvertedUnitPrice
                    amount={n.avg_price}
                    from={n.price_unit === 'mad_sqm' ? 'MAD' : 'AED'}
                    suffix={n.price_unit === 'mad_sqm' ? ' / m²' : ' / sqft'}
                  />{' '}
                  · {n.avg_yield.toFixed(1)}%
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 md:py-16">
        <div className="max-w-site mx-auto px-4 md:px-6 grid gap-8 lg:grid-cols-2 items-center">
          <ConciergeScene className="w-full max-w-md" />
          <div>
            <p className="eyebrow mb-2">{t('conciergeEyebrow')}</p>
            <h2 className="font-display text-2xl md:text-3xl font-bold">{t('conciergeTitle')}</h2>
            <p className="mt-3 text-muted leading-relaxed">{t('conciergeText')}</p>
            <OffPlanScene className="w-48 mt-6" />
          </div>
        </div>
      </section>

      <RdvSection />
    </>
  );
}
