import type { Metadata } from 'next';
import nextDynamic from 'next/dynamic';
import { setRequestLocale } from 'next-intl/server';
import { SellingEmptyState } from '@/components/market/SellingEmptyState';
import { Link } from '@/i18n/navigation';
import { HUB_COPY } from '@/components/developments/copy';
import { asDevLocale } from '@/lib/dev-locale';
import { JsonLd } from '@/components/ui/JsonLd';
import { getDeveloperProjects, getMarketZones, toZoneMedian } from '@/lib/data';
import { defaultMoroccoZone } from '@/components/arguments/zone-defaults';
import { toOffPlanProgramme } from '@/lib/programmes';
import { routing, type Locale } from '@/i18n/routing';
import { absoluteUrl, breadcrumbJsonLd, buildMetadata, localePath } from '@/lib/seo';

const DevelopmentsHub = nextDynamic(() => import('@/components/developments/DevelopmentsHub').then((mod) => mod.DevelopmentsHub));
const GoldenVisaMeter = nextDynamic(() => import('@/components/arguments/GoldenVisaMeter').then((mod) => mod.GoldenVisaMeter));

export const dynamic = 'force-dynamic';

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
        <link rel="preload" as="image" href="/media/editorial/villa-lumen-lcp.avif" type="image/avif" fetchPriority="high" />
        <div className="relative mx-auto max-w-[1180px] overflow-hidden rounded-[32px] border border-[#E7E3DC] bg-[#111111]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/media/editorial/villa-lumen-lcp.avif"
            alt=""
            width={780}
            height={520}
            fetchPriority="high"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover opacity-55"
          />
          {/* Voile dégradé : le texte reste lisible sur une photo claire (piscine, sable). */}
          <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#111111]/85 via-[#111111]/55 to-[#111111]/25" />
          <div className="relative px-6 py-16 md:px-10 md:py-20">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/80">{t.eyebrow}</p>
            <h1 className="mt-3 max-w-3xl font-display text-4xl font-semibold tracking-tight text-white md:text-5xl">{t.title}</h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/90">{t.intro}</p>
          </div>
        </div>
      </header>
      <GoldenVisaMeter locale={locKey} />
      <div className="mx-auto max-w-[1180px] px-4 py-10 md:px-8">
        {programmes.length === 0 ? (
          <div className="grid gap-4">
            <SellingEmptyState
              locale={locKey}
              zone={zone}
              alertHref="/marche"
              title={locKey === 'en' ? 'No programme published yet' : locKey === 'ar' ? 'لا مشروع منشور بعد' : 'Aucun programme publié pour l’instant'}
            />
            <div className="flex flex-wrap gap-2">
              <Link href="/pour-promoteurs" className="inline-flex min-h-11 items-center rounded-full bg-[#111111] px-4 py-2 text-sm font-semibold text-white">
                {locKey === 'en' ? 'List your programme' : locKey === 'ar' ? 'انشر مشروعك' : 'Publier un programme'}
              </Link>
              <Link href="/acheter" className="inline-flex min-h-11 items-center rounded-full border border-[#E7E3DC] bg-white px-4 py-2 text-sm font-semibold">
                {locKey === 'en' ? 'Browse cities' : locKey === 'ar' ? 'تصفح المدن' : 'Parcourir les villes'}
              </Link>
              <Link href="/investir" className="inline-flex min-h-11 items-center rounded-full border border-[#E7E3DC] bg-white px-4 py-2 text-sm font-semibold">
                {locKey === 'en' ? 'Invest' : locKey === 'ar' ? 'استثمار' : 'Investir'}
              </Link>
            </div>
          </div>
        ) : (
          <DevelopmentsHub locale={locKey} programmes={programmes} zone={zone} />
        )}
      </div>
    </>
  );
}
