import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { GuideArticle } from '@/components/guides/GuideArticle';
import { JsonLd } from '@/components/ui/JsonLd';
import { GUIDES, asGuideLocale, getGuide, locGuide } from '@/data/guides';
import { PILLAR_GUIDES } from '@/data/pillar-guides';
import { routing, type Locale } from '@/i18n/routing';
import { absoluteUrl, breadcrumbJsonLd, buildFaqJsonLd, buildMetadata, localePath } from '@/lib/seo';

export const dynamicParams = true;

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => [...GUIDES, ...PILLAR_GUIDES].map((guide) => ({ locale, slug: guide.slug })));
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const loc = asGuideLocale(locale);
  const guide = getGuide(slug);
  if (!guide) {
    return { title: 'Tivela', robots: { index: false, follow: true } };
  }
  return buildMetadata({
    title: locGuide(loc, guide.metaTitle),
    description: locGuide(loc, guide.metaDescription),
    path: `/guides/${guide.slug}`,
    locale: loc as Locale,
    ogImage: guide.image
  });
}

export default async function GuideSlugPage({
  params
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const loc = asGuideLocale(locale);
  setRequestLocale(loc);
  const guide = getGuide(slug);
  if (!guide) notFound();

  const url = absoluteUrl(localePath(loc, `/guides/${guide.slug}`));
  const title = locGuide(loc, guide.title);
  const description = locGuide(loc, guide.dek);

  return (
    <>
      <JsonLd
        data={[
          {
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: title,
            description,
            image: [absoluteUrl(guide.image)],
            datePublished: guide.published,
            dateModified: guide.updated,
            inLanguage: loc,
            mainEntityOfPage: url,
            author: {
              '@type': 'Organization',
              name: 'Tivela Immobilier',
              url: absoluteUrl()
            },
            publisher: {
              '@type': 'Organization',
              name: 'Tivela Immobilier',
              url: absoluteUrl(),
              logo: {
                '@type': 'ImageObject',
                url: absoluteUrl('/favicon.svg')
              }
            }
          },
          buildFaqJsonLd(guide.faq.map((item) => ({ question: locGuide(loc, item.q), answer: locGuide(loc, item.a) }))),
          breadcrumbJsonLd([
            { name: 'Tivela', url: localePath(loc) },
            { name: loc === 'ar' ? 'الأدلة' : 'Guides', url: localePath(loc, '/guides') },
            { name: title, url: localePath(loc, `/guides/${guide.slug}`) }
          ])
        ]}
      />
      <GuideArticle guide={guide} locale={loc} />
    </>
  );
}
