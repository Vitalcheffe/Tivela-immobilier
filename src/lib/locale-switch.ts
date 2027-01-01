import type { Locale } from '@/i18n/routing';
import { EN_TO_FR_PATH, FR_TO_EN_PATH } from './locale-switch-pairs';

/** Map a locale-free path onto the equivalent public URL for the target locale. */
export function pathForLocale(pathname: string, target: Locale): string {
  const path = pathname.startsWith('/') ? pathname : `/${pathname}`;
  if (target === 'en') return FR_TO_EN_PATH[path] ?? path;
  const frenchPath = EN_TO_FR_PATH[path] ?? path;
  return frenchPath;
}
