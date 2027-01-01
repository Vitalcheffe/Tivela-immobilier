import type { Metadata } from 'next';
import dynamic from 'next/dynamic';
import { setRequestLocale } from 'next-intl/server';
import Image from 'next/image';
import { IVORY_BLUR } from '@/lib/blur';
import { SellingEmptyState } from '@/components/market/SellingEmptyState';
import { HUB_COPY } from '@/components/developments/copy';
import { asDevLocale } from '@/lib/dev-locale';
import { JsonLd } from '@/components/ui/JsonLd';
import { getDeveloperProjects, getMarketZones, toZoneMedian } from '@/lib/data';
import { defaultMoroccoZone } from '@/components/arguments/zone-defaults';
import { toOffPlanProgramme } from '@/lib/programmes';
import { routing, type Locale } from '@/i18n/routing';
import { absoluteUrl, breadcrumbJsonLd, buildMetadata, localePath } from '@/lib/seo';

const DevelopmentsHub = dynamic(() => import('@/components/developments/DevelopmentsHub').then((mod) => mod.DevelopmentsHub));
const GoldenVisaMeter = dynamic(() => import('@/components/arguments/GoldenVisaMeter').then((mod) => mod.GoldenVisaMeter));

export const revalidate = 600;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const locKey = asDevLocale(locale);
  return buildMetadata({
    title: HUB_COPY[locKey].metaTitle,
    description: HUB_COPY[locKey].metaDescription,
    path: '/programmes',
    locale: locKey as Locale
  });
}

export default async function ProgrammesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const locKey = asDevLocale(locale);
  setRequestLocale(locale);
  const t = HUB_COPY[locKey];
  const programmes = (await getDeveloperProjects()).map(toOffPlanProgramme);
  const zone = defaultMoroccoZone((await getMarketZones()).map(toZoneMedian));

  return (
    <>
      <JsonLd
        data={[
          {
            '@context': 'https://schema.org',
            '@type': 'ItemList',
            name: t.metaTitle,
            numberOfItems: programmes.length,
            itemListElement: programmes.map((project, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              url: absoluteUrl(localePath(locKey, `/programmes/${project.slug}`)),
              name: project.title[locKey]
            }))
          },
          breadcrumbJsonLd([
            { name: 'Tivela', url: localePath(locKey) },
            { name: locKey === 'ar' ? 'المشاريع' : 'Programmes', url: localePath(locKey, '/programmes') }
          ])
        ]}
      />
      <header className="px-4 pt-4 md:px-8">
        <div className="relative mx-auto max-w-[1180px] overflow-hidden rounded-[32px] border border-[#E7E3DC] bg-[#111111]">
          <Image src="/media/editorial/villa-lumen-mobile.webp" alt="" fill priority fetchPriority="high" quality={45} sizes="100vw" placeholder="blur" blurDataURL={IVORY_BLUR} className="object-cover opacity-55" />
          <div className="relative px-6 py-16 md:px-10 md:py-20">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/80">{t.eyebrow}</p>
            <h1 className="mt-3 max-w-3xl font-display text-4xl font-semibold tracking-tight text-white md:text-5xl">{t.title}</h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/80">{t.intro}</p>
          </div>
        </div>
      </header>
      <GoldenVisaMeter locale={locKey} />
      <div className="mx-auto max-w-[1180px] px-4 py-10 md:px-8">
        {programmes.length === 0 ? (
          <SellingEmptyState
            locale={locKey}
            zone={zone}
            alertHref="/marche"
            title={locKey === 'en' ? 'No programme published yet' : locKey === 'ar' ? 'لا مشروع منشور بعد' : 'Aucun programme publié pour l’instant'}
          />
        ) : (
          <DevelopmentsHub locale={locKey} programmes={programmes} zone={zone} />
        )}
      </div>
    </>
  );
}
