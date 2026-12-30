import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { QuickSellerFunnel } from '@/components/sell/QuickSellerFunnel';
import { JsonLd } from '@/components/ui/JsonLd';
import { asAgencyLocale } from '@/components/agencies/agency-locale';
import { routing, type Locale } from '@/i18n/routing';
import { breadcrumbJsonLd, buildMetadata, localePath } from '@/lib/seo';

const META = {
  fr: {
    title: 'Vendre en 30 secondes — Tivela Immobilier',
    description:
      'Tunnel vendeur express au Maroc et aux Émirats Arabes Unis : type de bien, surface, fourchette marché et choix entre 3 propositions d’agences vérifiées ou une vente off-market confidentielle.'
  },
  en: {
    title: 'Sell in 30 seconds — Tivela Immobilier',
    description:
      'Express seller funnel for Morocco and the United Arab Emirates: property type, area, market range, then three verified agency proposals or a confidential off-market sale.'
  },
  ar: {
    title: 'البيع في 30 ثانية — تيڤيلا العقارية',
    description:
      'مسار بائع سريع في المغرب والإمارات العربية المتحدة: نوع العقار والمساحة ونطاق السوق ثم ثلاثة عروض من وكالات موثّقة أو بيع سري خارج السوق.'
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
    path: '/vendre-express',
    locale: locKey as Locale
  });
}

export default async function VendreExpressPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const locKey = asAgencyLocale(locale);
  setRequestLocale(locale);

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Tivela', url: localePath(locKey) },
          {
            name: locKey === 'ar' ? 'بيع سريع' : locKey === 'en' ? 'Express sale' : 'Vente express',
            url: localePath(locKey, '/vendre-express')
          }
        ])}
      />
      <QuickSellerFunnel locale={locKey} />
    </>
  );
}
