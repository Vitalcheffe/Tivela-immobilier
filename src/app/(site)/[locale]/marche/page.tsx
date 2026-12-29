import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { Reveal } from '@/components/providers/Reveal';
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
    { country: 'MA' as const, title: 'Maroc', hoods: hoods.filter((h) => h.country === 'MA') },
    { country: 'AE' as const, title: 'Dubaï', hoods: hoods.filter((h) => h.country === 'AE') }
  ];

  const label = (s: (typeof snapshots)[number]) => (loc === 'ar' ? s.indicator_ar : loc === 'en' ? s.indicator_en : s.indicator_fr);

  return (
    <>
      <JsonLd data={realEstateAgentJsonLd()} />
      <header className="bg-obsidian pt-14 md:pt-20 pb-10">
        <div className="max-w-editorial mx-auto px-5 md:px-8">
          <p className="eyebrow text-brass mb-4">Casa ↔ Dubaï</p>
          <h1 className="font-display text-4xl md:text-6xl font-medium text-alabaster">{t('title')}</h1>
          <p className="mt-4 text-[15px] text-slate max-w-xl">{t('subtitle')}</p>
        </div>
      </header>

      {/* Indicateurs */}
      <section className="bg-obsidian pb-16">
        <div className="max-w-editorial mx-auto px-5 md:px-8">
          <h2 className="font-display text-2xl md:text-3xl text-alabaster mb-8">{t('indicators')}</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {snapshots.map((s, i) => (
              <Reveal key={s.id} delay={i * 0.04}>
                <div className="rounded-[3px] border border-limestone/12 bg-charcoal p-5 h-full">
                  <p className="text-[12px] text-alabaster/75 leading-snug min-h-[2.6em]">{label(s)}</p>
                  <p className="mt-3 text-lg font-semibold text-alabaster tabular-nums">
                    {s.value >= 10000 ? new Intl.NumberFormat('en').format(s.value) : s.value}
                    <span className="text-[11.5px] font-normal text-brass ms-1.5">{s.unit}</span>
                  </p>
                  <p className="mt-2 text-[9.5px] uppercase tracking-[0.14em] text-slate/80">{s.source} · {s.period}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Quartiers */}
      <section className="bg-alabaster text-ink py-16 md:py-24">
        <div className="max-w-editorial mx-auto px-5 md:px-8">
          <h2 className="font-display text-3xl md:text-4xl mb-12">{t('neighborhoods')}</h2>
          <div className="space-y-16">
            {groups.map((g) => (
              <div key={g.country}>
                <div className="flex items-center gap-3 mb-6">
                  <h3 className="font-display text-2xl">{g.title}</h3>
                  <span className="h-px flex-1 bg-ink/10" />
                </div>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {g.hoods.map((n, i) => (
                    <Reveal key={n.id} delay={i * 0.04}>
                      <Link
                        href={`/marche/${n.city}/${n.slug}`}
                        className="group block rounded-[3px] border border-ink/10 bg-white/60 p-6 h-full hover:border-brass-deep/40 hover:shadow-card transition-all duration-500"
                      >
                        <p className="text-[10px] uppercase tracking-[0.2em] text-slate mb-2">
                          {loc === 'ar' ? n.city_label_ar : loc === 'en' ? n.city_label_en : n.city_label_fr}
                        </p>
                        <p className="font-display text-2xl group-hover:text-brass-deep transition-colors">
                          {loc === 'ar' ? n.name_ar : loc === 'en' ? n.name_en : n.name_fr}
                        </p>
                        <div className="mt-4 flex items-center justify-between text-[13px]">
                          <span className="text-ink/70 tabular-nums">
                            {new Intl.NumberFormat('en').format(n.avg_price)} {n.price_unit === 'mad_sqm' ? 'MAD/m²' : 'AED/sqft'}
                          </span>
                          <span className="text-brass-deep font-semibold tabular-nums">{n.avg_yield.toFixed(1)}%</span>
                        </div>
                      </Link>
                    </Reveal>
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
