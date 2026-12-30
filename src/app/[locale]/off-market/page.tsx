import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { OffMarketExperience } from '@/components/offmarket/OffMarketExperience';
import { offMarketCopy } from '@/components/offmarket/copy';
import { asOffMarketLocale } from '@/components/offmarket/locale';
import type { OffMarketDossier } from '@/components/offmarket/dossiers';
import { JsonLd } from '@/components/ui/JsonLd';
import { getProperties } from '@/lib/data';
import { routing, type Locale } from '@/i18n/routing';
import { breadcrumbJsonLd, buildFaqJsonLd, buildMetadata, localePath } from '@/lib/seo';
import type { Property } from '@/lib/types';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = asOffMarketLocale(locale);
  const copy = offMarketCopy(loc);
  return buildMetadata({
    title: copy.metaTitle,
    description: copy.metaDescription,
    path: '/off-market',
    locale: loc as Locale,
    ogImage: '/media/editorial/villa-pool-white.jpg'
  });
}

function dossierFromProperty(property: Property): OffMarketDossier {
  const image = property.gallery.find((item) => item.src)?.src ?? '/media/editorial/villa-pool-white.jpg';
  const city = { fr: property.city, en: property.city, ar: property.city };
  return {
    id: property.id,
    slug: property.slug,
    hub: property.currency === 'AED' ? 'AE' : 'MA',
    image,
    gallery: property.gallery.map((item) => item.src).filter((src): src is string => Boolean(src)),
    price: property.base_price,
    currency: property.currency,
    yieldNet: property.estimated_yield,
    surfaceMin: property.surface_min,
    surfaceMax: property.surface_max,
    bedrooms: property.bedrooms_min ?? 0,
    title: { fr: property.title_fr, en: property.title_en, ar: property.title_ar },
    teaser: { fr: property.description_fr, en: property.description_en, ar: property.description_ar },
    city,
    district: city,
    typology: { fr: property.category, en: property.category, ar: property.category },
    address: city,
    floorplans: { fr: '', en: '', ar: '' },
    motivation: { fr: '', en: '', ar: '' },
    specs: [],
    corridorLow: property.base_price,
    corridorHigh: property.base_price,
    comparables: [],
    diligence: []
  };
}

export default async function OffMarketPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const loc = asOffMarketLocale(locale);
  const copy = offMarketCopy(loc);
  setRequestLocale(locale);
  const catalog = (await getProperties()).filter((property) => property.status === 'exception').map(dossierFromProperty);

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: 'Tivela', url: localePath(loc) },
            { name: copy.breadcrumb, url: localePath(loc, '/off-market') }
          ]),
          buildFaqJsonLd(copy.faqs.map((faq) => ({ question: faq.q, answer: faq.a })))
        ]}
      />
      <OffMarketExperience locale={loc} catalog={catalog} />
    </>
  );
}
