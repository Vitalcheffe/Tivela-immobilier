import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { UniverseHub } from '@/components/search-universe/UniverseHub';
import { buildMetadata } from '@/lib/seo';
import type { Locale } from '@/i18n/routing';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  if (locale === 'fr') {
    return buildMetadata({
      title: 'Investir au Maroc et aux Émirats | Tivela',
      description: 'Index des pages marché Tivela : pays, villes, communautés et intentions d’achat, avec médianes publiées uniquement.',
      path: '/investir',
      locale: 'fr'
    });
  }
  if (locale !== 'en') notFound();
  return buildMetadata({
    title: 'Invest in Morocco and the UAE | Tivela',
    description: 'Index of Tivela market pages: country, city, community and buying intent, with published medians only.',
    path: '/invest',
    locale: 'en'
  });
}

export default async function InvestHubPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (locale === 'fr') redirect('/fr/investir');
  if (locale !== 'en') notFound();
  setRequestLocale(locale as Locale);
  return <UniverseHub lang="en" />;
}
