import type { Metadata } from 'next';
import nextDynamic from 'next/dynamic';
import { setRequestLocale } from 'next-intl/server';
import { diasporaZonesFromMedians } from '@/lib/diaspora/zones';
import { getMarketZones, toZoneMedian } from '@/lib/data';
import { buildMetadata } from '@/lib/seo';
import { routing, type Locale } from '@/i18n/routing';

const InvestorWorkspace = nextDynamic(() =>
  import('@/components/dashboards/investor/InvestorWorkspace').then((mod) => mod.InvestorWorkspace)
);

export const dynamic = 'force-dynamic';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = (locale === 'en' || locale === 'ar' ? locale : 'fr') as Locale;
  const title =
    loc === 'en' ? 'Investor workspace | Tivela' : loc === 'ar' ? 'مساحة المستثمر | تيڤيلا' : 'Espace investisseur | Tivela';
  const description =
    loc === 'en'
      ? 'Ticket, target yield, corridor watchlist, saved memos and alerts on published zone medians.'
      : loc === 'ar'
        ? 'التذكرة والعائد المستهدف ومراقبة الممر والمذكرات والتنبيهات على وسطاء المناطق المنشورة.'
        : 'Ticket, rendement cible, veille corridor, mémos gardés et alertes sur les médianes de zones publiées.';
  return buildMetadata({
    title,
    description,
    path: '/workspace/investisseur',
    locale: loc,
    index: false
  });
}

export default async function InvestorWorkspacePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const zones = diasporaZonesFromMedians((await getMarketZones()).map(toZoneMedian));
  return <InvestorWorkspace locale={locale} zones={zones} />;
}
