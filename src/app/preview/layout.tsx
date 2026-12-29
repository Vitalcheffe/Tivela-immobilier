import { cookies } from 'next/headers';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { routing } from '@/i18n/routing';

/** Layout i18n autonome pour les pages preview (hors segment [locale]). */
export default async function PreviewLayout({ children }: { children: React.ReactNode }) {
  const store = await cookies();
  const cookieLocale = store.get('NEXT_LOCALE')?.value;
  const locale = routing.locales.includes(cookieLocale as (typeof routing.locales)[number])
    ? (cookieLocale as (typeof routing.locales)[number])
    : routing.defaultLocale;

  setRequestLocale(locale);
  const messages = await getMessages({ locale });

  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      {children}
    </NextIntlClientProvider>
  );
}
