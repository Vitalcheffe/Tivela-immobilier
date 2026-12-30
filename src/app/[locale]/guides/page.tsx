import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { GuidesHub } from '@/components/guides/GuidesHub';
import { guidesHubCopy } from '@/components/guides/copy';
import { JsonLd } from '@/components/ui/JsonLd';
import { GUIDES, asGuideLocale, locGuide } from '@/data/guides';
import { PILLAR_GUIDES } from '@/data/pillar-guides';
import { routing, type Locale } from '@/i18n/routing';
import { absoluteUrl, breadcrumbJsonLd, buildMetadata, localePath } from '@/lib/seo';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const loc = asGuideLocale(locale);
  const copy = guidesHubCopy(loc);
  return buildMetadata({
    title: copy.metaTitle,
    description: copy.metaDescription,
    path: '/guides',
    locale: loc as Locale,
    ogImage: '/media/editorial/hero-daylight.jpg'
  });
}

export default async function GuidesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const loc = asGuideLocale(locale);
  setRequestLocale(loc);
  const copy = guidesHubCopy(loc);

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: 'Tivela', url: localePath(loc) },
            { name: loc === 'ar' ? 'الأدلة' : loc === 'en' ? 'Guides' : 'Guides', url: localePath(loc, '/guides') }
          ]),
          {
            '@context': 'https://schema.org',
            '@type': 'ItemList',
            name: copy.metaTitle,
            numberOfItems: GUIDES.length + PILLAR_GUIDES.length,
            itemListElement: [...PILLAR_GUIDES, ...GUIDES].map((guide, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              url: absoluteUrl(localePath(loc, `/guides/${guide.slug}`)),
              name: locGuide(loc, guide.title)
            }))
          }
        ]}
      />
      <GuidesHub locale={loc} />
    </>
  );
}
