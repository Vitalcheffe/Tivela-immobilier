import { cookies } from 'next/headers';
import { LocaleDocumentShell } from '@/components/layout/LocaleDocumentShell';
import { LocaleNotFound } from '@/components/layout/LocaleNotFound';

export const metadata = {
  title: '404 — Tivela Immobilier'
};

export default async function NotFound() {
  const cookieLocale = (await cookies()).get('NEXT_LOCALE')?.value;
  const locale = cookieLocale === 'en' || cookieLocale === 'ar' ? cookieLocale : 'fr';
  return (
    <LocaleDocumentShell locale={locale}>
      <LocaleNotFound />
    </LocaleDocumentShell>
  );
}
