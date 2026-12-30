import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { AgencyProfileView } from '@/components/agencies/AgencyProfileView';
import { asAgencyLocale } from '@/components/agencies/agency-locale';
import { agencyProfileDescription, agencyProfileTitle } from '@/components/agencies/agency-dossier';
import { JsonLd } from '@/components/ui/JsonLd';
import { getAgencyBySlug } from '@/lib/data';
import { routing, type Locale } from '@/i18n/routing';
import { buildMetadata } from '@/lib/seo';
import { agencyProfileJsonLd } from './agency-profile-seo';

export const dynamicParams = true;

export function generateStaticParams() {
  // Aucun slug pré-généré : les profils réels (base `agencies`) sont rendus à
  // la demande ; une base vide ne fabrique aucune page.
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const agency = await getAgencyBySlug(slug);
  if (!agency) {
    return {
      title: locale === 'ar' ? 'الملف غير موجود — تيڤيلا' : locale === 'en' ? 'Profile not found — Tivela' : 'Profil introuvable — Tivela',
      robots: { index: false, follow: true }
    };
  }
  const locKey = asAgencyLocale(locale);
  return buildMetadata({
    title: agencyProfileTitle(locKey, agency),
    description: agencyProfileDescription(locKey, agency),
    path: `/agences/${slug}`,
    locale: locKey as Locale
  });
}

export default async function AgencyProfilePage({
  params
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const locKey = asAgencyLocale(locale);
  setRequestLocale(locale);
  const agency = await getAgencyBySlug(slug);
  if (!agency) notFound();

  return (
    <>
      <JsonLd data={agencyProfileJsonLd(locKey, agency)} />
      <AgencyProfileView locale={locKey} agency={agency} />
    </>
  );
}
