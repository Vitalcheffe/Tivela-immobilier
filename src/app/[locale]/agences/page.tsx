import type { Metadata } from 'next';
import Link from 'next/link';
import { setRequestLocale } from 'next-intl/server';
import { AgencyDirectory } from '@/components/agencies/AgencyDirectory';
import { JsonLd } from '@/components/ui/JsonLd';
import { agencies, asAgencyLocale, loc } from '@/data/agencies';
import { routing, type Locale } from '@/i18n/routing';
import { absoluteUrl, breadcrumbJsonLd, buildMetadata, localePath } from '@/lib/seo';

const META = {
  fr: {
    title: 'Agences et conseillers vérifiés — Tivela Immobilier',
    description:
      'Annuaire des agences partenaires et conseillers indépendants vérifiés à Casablanca, Rabat, Marrakech, Tanger et Dubaï.'
  },
  en: {
    title: 'Verified agencies and advisors — Tivela Immobilier',
    description:
      'Directory of verified partner agencies and independent advisors in Casablanca, Rabat, Marrakesh, Tangier and Dubai.'
  },
  ar: {
    title: 'وكالات ومستشارون موثّقون — تيڤيلا العقارية',
    description:
      'دليل الوكالات الشريكة والمستشارين المستقلين الموثّقين في الدار البيضاء والرباط ومراكش وطنجة ودبي.'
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

  const itemList = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: META[locKey].title,
    numberOfItems: agencies.length,
    itemListElement: agencies.map((agency, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      url: absoluteUrl(localePath(locKey, `/agences/${agency.slug}`)),
      name: loc(locKey, agency.name)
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
      <div className="border-b border-line bg-surface">
        <div className="mx-auto max-w-site px-4 py-12 md:px-6 md:py-16">
          <p className="eyebrow">{locKey === 'ar' ? 'شركاء موثّقون' : locKey === 'en' ? 'Verified partners' : 'Partenaires vérifiés'}</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight md:text-5xl">
            {locKey === 'ar'
              ? 'وكالات ومستشارون يفتخرون برابط تيڤيلا.'
              : locKey === 'en'
                ? 'Agencies and advisors proud to share their Tivela URL.'
                : 'Des agences et conseillers fiers de partager leur URL Tivela.'}
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted">
            {locKey === 'ar'
              ? 'ملفات عرض للدار البيضاء وبوسكورة والرباط ومراكش وطنجة ودبي. الشارات والمؤشرات استرشادية إلى حين التحقق التشغيلي.'
              : locKey === 'en'
                ? 'Showcase profiles for Casablanca, Bouskoura, Rabat, Marrakesh, Tangier and Dubai. Badges and metrics stay indicative until operational verification.'
                : 'Profils vitrine pour Casablanca, Bouskoura, Rabat, Marrakech, Tanger et Dubaï. Badges et métriques indicatifs jusqu’à la vérification opérationnelle.'}
          </p>
          <Link href={`/${locKey}/vendre-express`} className="btn-primary mt-6">
            {locKey === 'ar' ? 'بيع سريع في 30 ثانية' : locKey === 'en' ? 'Sell in 30 seconds' : 'Vendre en 30 secondes'}
          </Link>
        </div>
      </div>
      <div className="mx-auto max-w-site px-4 py-10 md:px-6">
        <AgencyDirectory locale={locKey} />
      </div>
    </>
  );
}
