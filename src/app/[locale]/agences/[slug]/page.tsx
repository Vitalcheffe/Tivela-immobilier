import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { AgencyProfileView } from '@/components/agencies/AgencyProfileView';
import { agencyProfileDescription, agencyProfileTitle } from '@/components/agencies/agency-dossier';
import { JsonLd } from '@/components/ui/JsonLd';
import { agencies, asAgencyLocale, getAgencyBySlug } from '@/data/agencies';
import { routing, type Locale } from '@/i18n/routing';
import { buildMetadata } from '@/lib/seo';
import { agencyProfileJsonLd } from './agency-profile-seo';

export const dynamicParams = true;

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => agencies.map((agency) => ({ locale, slug: agency.slug })));
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const agency = getAgencyBySlug(slug);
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
    locale: locKey as Locale,
    ogImage: agency.coverImage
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
  const agency = getAgencyBySlug(slug);
  if (!agency) notFound();

  return (
    <>
      <JsonLd data={agencyProfileJsonLd(locKey, agency)} />
      <AgencyProfileView locale={locKey} agency={agency} />
    </>
  );
}
