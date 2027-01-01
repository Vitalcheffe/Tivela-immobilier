import { notFound, redirect } from 'next/navigation';
import { findUniversePage, universePageBySlug, universePairForPage } from './catalog';
import type { UniversePage } from './types';

export function requireUniversePage(locale: string, path: string): UniversePage {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  const page = findUniversePage(locale, normalized);
  if (page) return page;
  if (locale === 'ar') notFound();

  const other = locale === 'fr' ? 'en' : 'fr';
  const foreign = universePageBySlug(`/${other}${normalized}`);
  if (foreign) {
    const pair = universePairForPage(foreign);
    if (pair) redirect(locale === 'fr' ? pair.fr.slug : pair.en.slug);
  }
  notFound();
}
