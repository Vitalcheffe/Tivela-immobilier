import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Reveal } from '@/components/providers/Reveal';
import { buildMetadata, realEstateAgentJsonLd } from '@/lib/seo';
import { JsonLd } from '@/components/ui/JsonLd';
import { Clapperboard, MessageSquareText, Presentation, LineChart } from 'lucide-react';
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
  const tHome = await getTranslations({ locale, namespace: 'home' });

  const modules = [
    { icon: Clapperboard, eyebrow: t('s1_eyebrow'), title: t('s1_title'), text: t('s1_text'), img: '/media/library/interior-01.jpg' },
    { icon: MessageSquareText, eyebrow: t('s2_eyebrow'), title: t('s2_title'), text: t('s2_text'), img: '/media/library/interior-03.jpg' },
    { icon: Presentation, eyebrow: t('s3_eyebrow'), title: t('s3_title'), text: t('s3_text'), img: '/media/library/penthouse-05.jpg', demo: true },
    { icon: LineChart, eyebrow: t('s4_eyebrow'), title: t('s4_title'), text: t('s4_text'), img: '/media/library/facade-04.jpg' }
  ];

  return (
    <>
      <JsonLd data={realEstateAgentJsonLd()} />

      <header className="relative -mt-16 md:-mt-[74px] pt-36 md:pt-48 pb-16 md:pb-24 overflow-hidden bg-obsidian grain">
        <div className="absolute inset-0 opacity-30">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/media/library/interior-01.jpg" alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-obsidian/70 via-obsidian/60 to-obsidian" />
        </div>
        <div className="relative max-w-editorial mx-auto px-5 md:px-8">
          <p className="eyebrow text-brass mb-5">{t('title')}</p>
          <h1 className="font-display text-4xl md:text-6xl font-medium text-alabaster max-w-3xl leading-[1.06]">
            {tHome('studioTitle')}
          </h1>
          <p className="mt-5 text-[15px] text-slate max-w-2xl leading-relaxed">{t('subtitle')}</p>
          <div className="mt-9 flex flex-col sm:flex-row gap-4">
            <Link href="/contact" className="btn-primary">{t('pitch')}</Link>
            <Link href="/preview/atlas-horizon?token=TIVELA-AH-2026" className="btn-ghost-dark">{t('s3_cta')}</Link>
          </div>
        </div>
      </header>

      {/* Modules */}
      <section className="bg-obsidian pb-20">
        <div className="max-w-editorial mx-auto px-5 md:px-8 space-y-16 md:space-y-24">
          {modules.map((m, i) => (
            <div key={m.eyebrow} className={`grid gap-10 lg:grid-cols-2 items-center ${i % 2 === 1 ? 'lg:[&>*:first-child]:order-2' : ''}`}>
              <Reveal>
                <div className="space-y-4">
                  <span className="inline-flex items-center justify-center w-12 h-12 rounded-full border border-brass/30 bg-brass/10">
                    <m.icon size={20} className="text-brass" />
                  </span>
                  <p className="eyebrow text-brass !mb-1 pt-3">{m.eyebrow}</p>
                  <h2 className="font-display text-3xl md:text-4xl font-medium text-alabaster leading-tight">{m.title}</h2>
                  <p className="text-[15px] leading-[1.85] text-alabaster/70">{m.text}</p>
                  {m.demo ? (
                    <Link href="/preview/atlas-horizon?token=TIVELA-AH-2026" className="btn-ghost-dark mt-3">
                      {t('s3_cta')}
                    </Link>
                  ) : null}
                </div>
              </Reveal>
              <Reveal delay={0.12}>
                <div className="relative overflow-hidden rounded-[3px] border border-limestone/12 aspect-[4/3] group">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={m.img} alt={m.title} className="h-full w-full object-cover transition-transform duration-[1400ms] group-hover:scale-[1.04]" loading="lazy" />
                  <div className="absolute inset-0 bg-gradient-to-t from-obsidian/50 to-transparent" />
                </div>
              </Reveal>
            </div>
          ))}
        </div>
      </section>

      {/* Pitch */}
      <section className="bg-alabaster text-ink py-20 md:py-28">
        <div className="max-w-editorial mx-auto px-5 md:px-8">
          <SectionHeading eyebrow={t('pitch')} title={t('pitch_text')} light />
          <Reveal className="mt-10 flex flex-col sm:flex-row gap-4">
            <Link href="/contact" className="btn-primary">{t('pitch')}</Link>
            <Link href="/collection" className="btn-ghost-light">{tHome('studio_demo')}</Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}
