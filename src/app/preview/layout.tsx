import Link from 'next/link';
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
          <CurrencyProvider>
            <header className="px-4 pt-4">
              <div className="mx-auto flex max-w-[1180px] items-center justify-between rounded-full border border-[#E7E3DC] bg-white px-4 py-2">
                <Link href={`/${locale}`} className="text-sm font-semibold tracking-[0.16em]">TIVELA</Link>
                <Link href={`/${locale}`} className="text-sm text-[#5C5852]">{locale === 'en' ? 'Site' : locale === 'ar' ? 'الموقع' : 'Site'}</Link>
              </div>
            </header>
            {children}
          </CurrencyProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
