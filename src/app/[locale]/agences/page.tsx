import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { AgencyDirectory } from '@/components/agencies/AgencyDirectory';
import { AgencyDirectoryHero } from '@/components/agencies/AgencyDirectoryHero';
import { asAgencyLocale } from '@/components/agencies/agency-locale';
import { JsonLd } from '@/components/ui/JsonLd';
import { getAgencies } from '@/lib/data';
import { routing, type Locale } from '@/i18n/routing';
import { absoluteUrl, breadcrumbJsonLd, buildMetadata, localePath } from '@/lib/seo';

const META = {
  fr: {
    title: 'Agences et conseillers vérifiés — Tivela Immobilier',
    description:
      'Annuaire des agences partenaires et conseillers indépendants vérifiés au Maroc et aux Émirats Arabes Unis.'
  },
  en: {
    title: 'Verified agencies and advisors — Tivela Immobilier',
    description:
      'Directory of verified partner agencies and independent advisors in Morocco and the United Arab Emirates.'
  },
  ar: {
    title: 'وكالات ومستشارون موثّقون — تيڤيلا العقارية',
    description:
      'دليل الوكالات الشريكة والمستشارين المستقلين الموثّقين في المغرب والإمارات العربية المتحدة.'
  }
} as const;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const locKey = asAgencyLocale(locale);
  return buildMetadata({
    title: META[locKey].title,
    description: META[locKey].description,
    path: '/agences',
    locale: locKey as Locale
  });
}

export default async function AgencesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const locKey = asAgencyLocale(locale);
  setRequestLocale(locale);
  // Agences réelles vérifiées uniquement (is_demo=false, verified=true).
  // Base vide aujourd'hui → l'annuaire affiche son état vide guidé.
  const agencies = await getAgencies();

  const itemList = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: META[locKey].title,
    numberOfItems: agencies.length,
    itemListElement: agencies.map((agency, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      url: absoluteUrl(localePath(locKey, `/agences/${agency.slug}`)),
      name: agency.name
    }))
  };

  return (
    <>
      <JsonLd
        data={[
          itemList,
          breadcrumbJsonLd([
            { name: 'Tivela', url: localePath(locKey) },
            { name: locKey === 'ar' ? 'الوكالات' : locKey === 'en' ? 'Agencies' : 'Agences', url: localePath(locKey, '/agences') }
          ])
        ]}
      />
      <AgencyDirectoryHero locale={locKey} profileCount={agencies.length} />
      <div className="mx-auto max-w-[1180px] px-4 py-12 md:px-8 md:py-16">
        <AgencyDirectory locale={locKey} agencies={agencies} />
      </div>
    </>
  );
}
