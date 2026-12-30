import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ListingExperience } from '@/components/property/ListingExperience';
import { getNeighborhoodBySlug, getProperty } from '@/lib/data';
import { buildMetadata, residenceJsonLd, breadcrumbJsonLd } from '@/lib/seo';
import { JsonLd } from '@/components/ui/JsonLd';
import type { Locale } from '@/i18n/routing';
import { properties as seedProperties } from '@/lib/data/seed/properties';

export function generateStaticParams() {
  return ['fr', 'en', 'ar'].flatMap((locale) => seedProperties.map((p) => ({ locale, slug: p.slug })));
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const p = await getProperty(slug);
  if (!p) return {};
  const title = locale === 'ar' ? p.title_ar : locale === 'en' ? p.title_en : p.title_fr;
  const description = (locale === 'ar' ? p.description_ar : locale === 'en' ? p.description_en : p.description_fr).slice(0, 155);
  return buildMetadata({
    title: `${title} — Tivela`,
    description,
    path: `/collection/${slug}`,
    locale: locale as Locale,
    ogImage: p.gallery.find((g) => g.src)?.src
  });
}

export default async function PropertyPage({
  params
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale as Locale);
  const p = await getProperty(slug);
  if (!p) notFound();

  const tCommon = await getTranslations({ locale, namespace: 'common' });
  const loc = locale as 'fr' | 'en' | 'ar';
  const title = loc === 'ar' ? p.title_ar : loc === 'en' ? p.title_en : p.title_fr;
  const description = loc === 'ar' ? p.description_ar : loc === 'en' ? p.description_en : p.description_fr;
  const hood = await getNeighborhoodBySlug(p.neighborhood_slug);
  const images = p.gallery.filter((g) => g.src).map((g) => ({
    src: g.src as string,
    alt: loc === 'ar' ? g.alt_ar : loc === 'en' ? g.alt_en : g.alt_fr
  }));

  return (
    <>
      <JsonLd
        data={[
          residenceJsonLd(p, hood),
          breadcrumbJsonLd([
            { name: 'Tivela', url: `/${locale}` },
            { name: tCommon('discover'), url: `/${locale}/collection` },
            { name: title, url: `/${locale}/collection/${slug}` }
          ])
        ]}
      />
      <ListingExperience
        property={p}
        title={title}
        description={description}
        images={images.length ? images : [{ src: '/media/editorial/villa-pool-white.jpg', alt: title }]}
        locale={loc}
      />
    </>
  );
}
