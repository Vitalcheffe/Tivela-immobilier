import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { FavoritesView } from '@/components/favorites/FavoritesView';
import { getProperties } from '@/lib/data';
import { buildMetadata } from '@/lib/seo';
import type { Locale } from '@/i18n/routing';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = (locale === 'en' || locale === 'ar' ? locale : 'fr') as Locale;
  return buildMetadata({
    title: loc === 'en' ? 'Saved homes — Tivela' : loc === 'ar' ? 'المفضلة — تيڤيلا' : 'Favoris — Tivela',
    description: loc === 'en' ? 'Homes saved on this device.' : loc === 'ar' ? 'العقارات المحفوظة على هذا الجهاز.' : 'Biens enregistrés sur cet appareil.',
    path: '/favoris',
    locale: loc,
    index: false
  });
}

export default async function FavorisPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const properties = await getProperties();
  return <FavoritesView properties={properties} />;
}
