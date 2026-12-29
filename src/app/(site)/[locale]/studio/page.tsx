import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import NextLink from 'next/link';
import { Link } from '@/i18n/navigation';
import { StudioScene, ConciergeScene, OffPlanScene } from '@/components/illustrations/Scenes';
import { buildMetadata, realEstateAgentJsonLd } from '@/lib/seo';
import { JsonLd } from '@/components/ui/JsonLd';
import type { Locale } from '@/i18n/routing';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'studio' });
  return buildMetadata({
    title: `${t('title')} — Tivela Immobilier`,
    description: t('subtitle'),
    path: '/studio',
    locale: locale as Locale
  });
}

export default async function StudioPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations({ locale, namespace: 'studio' });

  const modules = [
    { title: t('s1_title'), text: t('s1_text'), Scene: OffPlanScene },
    { title: t('s2_title'), text: t('s2_text'), Scene: ConciergeScene },
    { title: t('s3_title'), text: t('s3_text'), Scene: StudioScene },
    { title: t('s4_title'), text: t('s4_text'), Scene: StudioScene }
  ];

  return (
    <>
      <JsonLd data={realEstateAgentJsonLd()} />
      <header className="bg-surface border-b border-line">
        <div className="max-w-site mx-auto px-4 md:px-6 py-14 grid gap-8 lg:grid-cols-2 items-center">
          <div>
            <p className="eyebrow mb-3">{t('title')}</p>
            <h1 className="font-display text-4xl md:text-5xl font-bold">{t('hero')}</h1>
            <p className="mt-4 text-muted leading-relaxed">{t('subtitle')}</p>
            <div className="mt-7 flex flex-col sm:flex-row gap-3">
              <Link href="/contact" className="btn-primary">{t('pitch')}</Link>
              <NextLink href="/preview/atlas-horizon?token=TIVELA-AH-2026" className="btn-secondary">{t('s3_cta')}</NextLink>
            </div>
          </div>
          <StudioScene className="w-full" />
        </div>
      </header>

      <section className="max-w-site mx-auto px-4 md:px-6 py-14 space-y-12">
        {modules.map((m) => (
          <div key={m.title} className="grid gap-8 lg:grid-cols-2 items-center">
            <div>
              <h2 className="font-display text-2xl md:text-3xl font-bold">{m.title}</h2>
              <p className="mt-3 text-muted leading-relaxed">{m.text}</p>
            </div>
            <m.Scene className="w-full" />
          </div>
        ))}
      </section>
    </>
  );
}
