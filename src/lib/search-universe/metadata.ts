import type { Metadata } from 'next';
import { absoluteUrl, buildMetadata, localePath } from '@/lib/seo';
import type { Locale } from '@/i18n/routing';
import { counterpartSlug, pathWithoutLocale, universePairForPage } from './catalog';
import type { UniversePage } from './types';

export function universeLanguageAlternates(page: UniversePage): Record<string, string> {
  const pair = universePairForPage(page);
  const fr = pair?.fr.slug ?? (page.lang === 'fr' ? page.slug : counterpartSlug(page));
  const en = pair?.en.slug ?? (page.lang === 'en' ? page.slug : counterpartSlug(page));
  const languages: Record<string, string> = {
    fr: absoluteUrl(fr),
    en: absoluteUrl(en),
    'x-default': absoluteUrl(fr)
  };
  if (page.slug.endsWith('/diaspora') || page.slug.endsWith('/golden-visa')) {
    languages.ar = absoluteUrl(`/ar${page.slug.endsWith('/diaspora') ? '/diaspora' : '/golden-visa'}`);
  }
  return languages;
}

export function buildUniverseMetadata(page: UniversePage, index: boolean): Metadata {
  const path = pathWithoutLocale(page.slug);
  const base = buildMetadata({
    title: page.title,
    description: page.metaDescription,
    path,
    locale: page.lang as Locale,
    index
  });
  return {
    ...base,
    alternates: {
      canonical: absoluteUrl(localePath(page.lang, path)),
      languages: universeLanguageAlternates(page)
    }
  };
}

/** Keep FR/EN universe titles, and advertise the Arabic URL when that page is live. */
export function withArabicAlternate(metadata: Metadata, arabicPath: string): Metadata {
  const languages = {
    ...((metadata.alternates?.languages as Record<string, string> | undefined) ?? {}),
    ar: absoluteUrl(arabicPath)
  };
  return {
    ...metadata,
    alternates: {
      ...metadata.alternates,
      languages
    }
  };
}
