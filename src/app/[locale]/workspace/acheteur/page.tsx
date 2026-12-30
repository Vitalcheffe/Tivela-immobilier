import type { Metadata } from 'next';
import nextDynamic from 'next/dynamic';
import { setRequestLocale } from 'next-intl/server';
import { buyerCopy } from '@/components/dashboards/buyer/copy';
import { asBuyerLocale, listingFromProperty, type BuyerListing } from '@/components/dashboards/buyer/model';
import { getMarketZones, getProperties, toZoneMedian } from '@/lib/data';
import { buildMetadata } from '@/lib/seo';
import { routing, type Locale } from '@/i18n/routing';

const BuyerWorkspace = nextDynamic(() => import('@/components/dashboards/buyer/BuyerWorkspace').then((mod) => mod.BuyerWorkspace));

export const dynamic = 'force-dynamic';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = asBuyerLocale(locale);
  const copy = buyerCopy(loc);
  return buildMetadata({
    title: copy.metaWorkspaceTitle,
    description: copy.metaWorkspaceDescription,
    path: '/workspace/acheteur',
    locale: loc as Locale,
    index: false
  });
}

export default async function BuyerWorkspacePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  // Biens réels uniquement (is_demo = false). Base vide → état vide guidé.
  const [properties, zones] = await Promise.all([getProperties(), getMarketZones()]);
  const listings: BuyerListing[] = properties
    .map((property) => listingFromProperty(property))
    .filter((listing): listing is BuyerListing => listing !== null);

  return <BuyerWorkspace locale={locale} listings={listings} zones={zones.map(toZoneMedian)} />;
}
