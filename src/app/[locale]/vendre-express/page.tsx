import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { QuickSellerFunnel, type FunnelZone } from '@/components/sell/QuickSellerFunnel';
import { asAgencyLocale } from '@/components/agencies/agency-locale';
import { JsonLd } from '@/components/ui/JsonLd';
import { getAgencies, getMarketZones } from '@/lib/data';
import { routing, type Locale } from '@/i18n/routing';
import { breadcrumbJsonLd, buildMetadata, localePath } from '@/lib/seo';

const META = {
  fr: {
    title: 'Vendre en 30 secondes — Tivela Immobilier',
    description:
      'Tunnel vendeur express au Maroc et aux Émirats Arabes Unis : type de bien, surface, lecture de marché fondée sur les médianes de zones réelles, puis propositions d’agences vérifiées ou vente off-market confidentielle.'
  },
  en: {
    title: 'Sell in 30 seconds — Tivela Immobilier',
    description:
      'Express seller funnel for Morocco and the United Arab Emirates: property type, area, a market reading grounded in real zone medians, then verified agency proposals or a confidential off-market sale.'
  },
  ar: {
    title: 'البيع في 30 ثانية — تيڤيلا العقارية',
    description:
      'مسار بائع سريع في المغرب والإمارات العربية المتحدة: نوع العقار والمساحة وقراءة سوق مبنية على وسائط مناطق حقيقية، ثم عروض من وكالات موثّقة أو بيع سري خارج السوق.'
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

  // Zones de marché réelles (médianes agrégées en base) + agences réelles
  // vérifiées. Aucune médiane codée en dur ; base agences vide aujourd'hui →
  // le tunnel route le lead directement vers le desk Tivela.
  const [marketZones, agencies] = await Promise.all([getMarketZones(), getAgencies()]);
  const zones: FunnelZone[] = marketZones.map((z) => ({
    slug: z.slug,
    city: z.city,
    country: z.country === 'AE' ? 'AE' : 'MA',
    name: { fr: z.name_fr, en: z.name_en, ar: z.name_ar },
    cityLabel: {
      fr: z.city_label_fr ?? z.city,
      en: z.city_label_en ?? z.city,
      ar: z.city_label_ar ?? z.city
    },
    medianPricePerSqm: z.median_price_per_sqm,
    currency: z.currency === 'AED' ? 'AED' : 'MAD'
  }));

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
      <QuickSellerFunnel locale={locKey} zones={zones} agencies={agencies} />
    </>
  );
}
