import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { getMarketZones, toZoneMedian, zoneNameOf, zonePathOf } from '@/lib/data';
import { UAE_EMIRATES } from '@/data/observed-asking';
import { buildMetadata, breadcrumbJsonLd } from '@/lib/seo';
import { JsonLd } from '@/components/ui/JsonLd';
import type { Locale } from '@/i18n/routing';
import { formatNumber } from '@/lib/currency';

const COVERAGE: Record<string, { fr: string; en: string; ar: string }> = {
  ajman: { fr: 'Ajman', en: 'Ajman', ar: 'عجمان' },
  'umm-al-quwain': { fr: 'Umm Al Quwain', en: 'Umm Al Quwain', ar: 'أم القيوين' },
  fujairah: { fr: 'Fujaïrah', en: 'Fujairah', ar: 'الفجيرة' },
  dakhla: { fr: 'Dakhla', en: 'Dakhla', ar: 'الداخلة' }
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string; city: string }> }): Promise<Metadata> {
  const { locale, city } = await params;
  const loc = (locale === 'en' || locale === 'ar' ? locale : 'fr') as Locale;
  const zones = (await getMarketZones()).map(toZoneMedian).filter((zone) => zone.city === city);
  const name = zones[0]?.cityLabel[loc] ?? COVERAGE[city]?.[loc] ?? city;
  const title =
    loc === 'en' ? `${name} market guide — Tivela` : loc === 'ar' ? `دليل سوق ${name} — تيڤيلا` : `Guide marché ${name} — Tivela`;
  const description =
    zones.length > 0
      ? loc === 'en'
        ? `${name}: sourced zone medians, samples and indicative yields.`
        : loc === 'ar'
          ? `${name}: متوسطات مناطق موثّقة وعينات وعوائد إرشادية.`
          : `${name} : médianes de zone sourcées, échantillons et rendements indicatifs.`
      : loc === 'en'
        ? `${name} is navigable. Price medians are not published yet — request coverage.`
        : loc === 'ar'
          ? `${name} قابلة للتنقل. متوسطات الأسعار غير منشورة بعد — اطلب التغطية.`
          : `${name} est navigable. Les médianes de prix ne sont pas encore publiées — demandez la couverture.`;
  return buildMetadata({ title, description, path: `/marche/${city}`, locale: loc });
}

export default async function MarketCityPage({ params }: { params: Promise<{ locale: string; city: string }> }) {
  const { locale, city } = await params;
  setRequestLocale(locale as Locale);
  const loc = locale as 'fr' | 'en' | 'ar';
  const zones = (await getMarketZones()).map(toZoneMedian).filter((zone) => zone.city === city);
  const name = zones[0]?.cityLabel[loc] ?? COVERAGE[city]?.[loc] ?? city;
  const emirate = UAE_EMIRATES.find((item) => item.slug === city);

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Tivela', url: `/${locale}` },
          { name: loc === 'ar' ? 'السوق' : loc === 'en' ? 'Market' : 'Marché', url: `/${locale}/marche` },
          { name, url: `/${locale}/marche/${city}` }
        ])}
      />
      <header className="px-4 pt-4 md:px-8">
        <div className="mx-auto max-w-[1180px] rounded-[32px] bg-[linear-gradient(160deg,#dbeafe_0%,#f3e8ff_55%,#fce7f3_100%)] px-6 py-12 md:px-10">
          <span className="pill-sky">{emirate ? (loc === 'en' ? 'Emirate' : loc === 'ar' ? 'إمارة' : 'Émirat') : loc === 'en' ? 'City' : loc === 'ar' ? 'مدينة' : 'Ville'}</span>
          <h1 className="mt-4 font-display text-4xl font-semibold tracking-tight md:text-5xl">{name}</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">
            {zones.length > 0
              ? loc === 'en'
                ? 'Open a zone for the P25–P75 band, sample and source. Figures stay indicative.'
                : loc === 'ar'
                  ? 'افتح منطقة لنطاق الربيع والعينة والمصدر. الأرقام إرشادية.'
                  : 'Ouvrez une zone pour la bande P25–P75, l’échantillon et la source. Les chiffres restent indicatifs.'
              : loc === 'en'
                ? 'This place is part of the corridor, but no sourced median is published yet. Ask for coverage or set an alert.'
                : loc === 'ar'
                  ? 'هذا المكان جزء من الممر، لكن لا متوسط موثّق منشور بعد. اطلب التغطية أو فعّل تنبيهاً.'
                  : 'Ce lieu fait partie du corridor, mais aucune médiane sourcée n’est encore publiée. Demandez la couverture ou créez une alerte.'}
          </p>
        </div>
      </header>
      <section className="mx-auto max-w-[1180px] px-4 py-10 md:px-8">
        {zones.length === 0 ? (
          <div className="rounded-[28px] bg-white p-8 shadow-card">
            <p className="text-sm text-muted">
              {loc === 'en' ? 'No invented prices. Coverage request only.' : loc === 'ar' ? 'لا أسعار مختلقة. طلب تغطية فقط.' : 'Aucun prix inventé. Demande de couverture uniquement.'}
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href={`/contact?coverage=${city}`} className="btn-primary">{loc === 'en' ? 'Request coverage' : loc === 'ar' ? 'اطلب التغطية' : 'Demander la couverture'}</Link>
              <Link href="/marche" className="btn-secondary">{loc === 'en' ? 'Back to market' : loc === 'ar' ? 'العودة إلى السوق' : 'Retour au marché'}</Link>
            </div>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {zones.map((zone) => (
              <Link key={zone.slug} href={zonePathOf(zone)} className="rounded-[24px] bg-white p-5 shadow-card hover:shadow-lift">
                <p className="text-lg font-semibold">{zoneNameOf(zone, loc)}</p>
                <p className="mt-3 text-sm tabular-nums" dir="ltr">
                  {formatNumber(zone.medianPricePerSqm, loc)} {zone.currency}/m² · {loc === 'en' ? 'sample' : loc === 'ar' ? 'العينة' : 'échantillon'} {formatNumber(zone.sampleCount, loc)}
                </p>
                <p className="mt-1 text-xs text-muted">
                  P25–P75 {formatNumber(zone.p25PricePerSqm, loc)}–{formatNumber(zone.p75PricePerSqm, loc)}
                </p>
              </Link>
            ))}
          </div>
        )}
        <Link href={`/carte?hub=${emirate || city === 'dubai' ? 'AE' : 'MA'}&region=${city}`} className="mt-6 inline-flex text-sm font-semibold text-cobalt">
          {loc === 'en' ? 'Open the map' : loc === 'ar' ? 'افتح الخريطة' : 'Ouvrir la carte'} ↗
        </Link>
      </section>
    </>
  );
}
