import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Hero } from '@/components/home/Hero';
import { PropertyCard } from '@/components/collection/PropertyCard';
import { Reveal } from '@/components/providers/Reveal';
import { BarometerSection } from '@/components/home/BarometerSection';
import { StudioSection } from '@/components/home/StudioSection';
import { RdvSection } from '@/components/home/RdvSection';
import { getFeaturedProperties, getMarketSnapshots } from '@/lib/data';
import { Link } from '@/i18n/navigation';
import { realEstateAgentJsonLd } from '@/lib/seo';
import { JsonLd } from '@/components/ui/JsonLd';
import type { Locale } from '@/i18n/routing';

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations('home');
  const tCommon = await getTranslations('common');
  const [featured, snapshots] = await Promise.all([getFeaturedProperties(), getMarketSnapshots()]);

  return (
    <>
      <JsonLd data={realEstateAgentJsonLd()} />
      <Hero />

      {/* ———— Collection privée ———— */}
      <section className="bg-obsidian py-20 md:py-28">
        <div className="max-w-editorial mx-auto px-5 md:px-8">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10 md:mb-14">
            <div>
              <p className="eyebrow text-brass mb-5">{t('collectionEyebrow')}</p>
              <h2 className="font-display text-4xl md:text-5xl leading-[1.08] font-medium text-alabaster">
                {t('collectionTitle')}
              </h2>
              <p className="mt-4 text-[15px] text-slate max-w-xl leading-relaxed">{t('collectionSubtitle')}</p>
            </div>
            <Link href="/collection" className="btn-ghost-dark shrink-0">
              {tCommon('viewAll')}
            </Link>
          </div>

          <div className="grid gap-6 md:gap-8 md:grid-cols-2">
            {featured.slice(0, 5).map((p, i) => (
              <Reveal key={p.id} delay={i * 0.07}>
                <PropertyCard property={p} large={i === 0} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ———— Studio IA ———— */}
      <StudioSection />

      {/* ———— Baromètre ———— */}
      <BarometerSection snapshots={snapshots} />

      {/* ———— Rendez-vous privé / Off-market ———— */}
      <RdvSection />
    </>
  );
}
