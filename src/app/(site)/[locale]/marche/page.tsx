import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { getMarketSnapshots, getNeighborhoods } from '@/lib/data';
import { buildMetadata, realEstateAgentJsonLd } from '@/lib/seo';
import { JsonLd } from '@/components/ui/JsonLd';
import type { Locale } from '@/i18n/routing';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'market' });
  return buildMetadata({
    title: `${t('title')} — Tivela Immobilier`,
    description: t('subtitle'),
    path: '/marche',
    locale: locale as Locale
  });
}

export default async function MarketPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const loc = locale as 'fr' | 'en' | 'ar';
  const t = await getTranslations({ locale, namespace: 'market' });
  const [snapshots, hoods] = await Promise.all([getMarketSnapshots(), getNeighborhoods()]);
  const groups = [
    { country: 'MA' as const, title: loc === 'ar' ? 'المغرب' : loc === 'en' ? 'Morocco' : 'Maroc', hoods: hoods.filter((h) => h.country === 'MA') },
    { country: 'AE' as const, title: loc === 'ar' ? 'دبي' : loc === 'en' ? 'Dubai' : 'Dubaï', hoods: hoods.filter((h) => h.country === 'AE') }
  ];
  const label = (s: (typeof snapshots)[number]) => (loc === 'ar' ? s.indicator_ar : loc === 'en' ? s.indicator_en : s.indicator_fr);

  return (
    <>
      <JsonLd data={realEstateAgentJsonLd()} />
      <header className="bg-surface border-b border-line">
        <div className="max-w-site mx-auto px-4 md:px-6 py-12">
          <h1 className="font-display text-3xl md:text-4xl font-bold">{t('title')}</h1>
          <p className="mt-3 text-muted max-w-2xl">{t('subtitle')}</p>
        </div>
      </header>

      <section className="max-w-site mx-auto px-4 md:px-6 py-12">
        <h2 className="font-display text-2xl font-bold mb-6">{t('indicators')}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {snapshots.map((s) => (
            <div key={s.id} className="card p-5">
              <p className="text-sm text-muted min-h-[2.6em]">{label(s)}</p>
              <p className="mt-3 text-xl font-bold tabular-nums">
                {s.value >= 10000 ? s.value.toLocaleString() : s.value}
                <span className="ms-1 text-xs font-medium text-muted">{s.unit}</span>
              </p>
              <p className="mt-2 text-[11px] text-muted">{s.source} · {s.period}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-surface py-12">
        <div className="max-w-site mx-auto px-4 md:px-6">
          <h2 className="font-display text-2xl font-bold mb-8">{t('neighborhoods')}</h2>
          <div className="space-y-12">
            {groups.map((g) => (
              <div key={g.country}>
                <h3 className="font-bold text-xl mb-4">{g.title}</h3>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {g.hoods.map((n) => (
                    <Link key={n.id} href={`/marche/${n.city}/${n.slug}`} className="card p-5 hover:shadow-lift transition-shadow">
                      <p className="text-xs text-muted">{loc === 'ar' ? n.city_label_ar : loc === 'en' ? n.city_label_en : n.city_label_fr}</p>
                      <p className="font-bold text-lg mt-1">{loc === 'ar' ? n.name_ar : loc === 'en' ? n.name_en : n.name_fr}</p>
                      <div className="mt-3 flex justify-between text-sm">
                        <span className="tabular-nums">{n.avg_price.toLocaleString()} {n.price_unit === 'mad_sqm' ? 'MAD/m²' : 'AED/sqft'}</span>
                        <span className="text-yield font-semibold tabular-nums">{n.avg_yield.toFixed(1)}%</span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
