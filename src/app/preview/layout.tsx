import { cookies } from 'next/headers';
import localFont from 'next/font/local';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import { CurrencyProvider } from '@/components/providers/CurrencyProvider';
import '@/styles/globals.css';

const jakarta = localFont({
  src: [
    { path: '../../fonts/PlusJakartaSans-400.ttf', weight: '400', style: 'normal' },
    { path: '../../fonts/PlusJakartaSans-600.ttf', weight: '600', style: 'normal' },
    { path: '../../fonts/PlusJakartaSans-700.ttf', weight: '700', style: 'normal' }
  ],
  variable: '--font-jakarta',
  display: 'swap'
});

const kufi = localFont({
  src: [
    { path: '../../fonts/NotoKufiArabic-400.ttf', weight: '400', style: 'normal' },
    { path: '../../fonts/NotoKufiArabic-700.ttf', weight: '700', style: 'normal' }
  ],
  variable: '--font-kufi',
  display: 'swap'
});

export default async function PreviewLayout({ children }: { children: React.ReactNode }) {
  const store = await cookies();
  const cookieLocale = store.get('NEXT_LOCALE')?.value;
  const locale = routing.locales.includes(cookieLocale as (typeof routing.locales)[number])
    ? (cookieLocale as (typeof routing.locales)[number])
    : routing.defaultLocale;

  setRequestLocale(locale);
  const messages = await getMessages({ locale });

  return (
    <html lang={locale} dir={locale === 'ar' ? 'rtl' : 'ltr'} className={`${jakarta.variable} ${kufi.variable}`}>
      <body className="bg-canvas text-ink antialiased">
        <NextIntlClientProvider locale={locale} messages={messages}>
          <CurrencyProvider>{children}</CurrencyProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
