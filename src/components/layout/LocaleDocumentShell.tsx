import { notFound } from 'next/navigation';
import localFont from 'next/font/local';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import { CurrencyProvider } from '@/components/providers/CurrencyProvider';
import { FavoritesProvider } from '@/components/providers/FavoritesProvider';
import { SiteChrome } from '@/components/layout/SiteChrome';
import { JsonLd } from '@/components/ui/JsonLd';
import { MetaPixel } from '@/components/analytics/MetaPixel';
import { TivelaAdvisor } from '@/components/advisor/TivelaAdvisor';
import { buildSiteGraphJsonLd } from '@/lib/seo';
import '@/styles/globals.css';

const jakarta = localFont({
  src: [
    { path: '../../fonts/PlusJakartaSans-400.woff2', weight: '400', style: 'normal' },
    { path: '../../fonts/PlusJakartaSans-600.woff2', weight: '600', style: 'normal' }
  ],
  variable: '--font-jakarta',
  display: 'swap',
  preload: false
});

const instrument = localFont({
  src: [{ path: '../../fonts/InstrumentSerif-Italic.woff2', weight: '400', style: 'italic' }],
  variable: '--font-instrument',
  display: 'swap',
  preload: false
});

const amiri = localFont({
  src: [
    { path: '../../fonts/Amiri-400.woff2', weight: '400', style: 'normal' },
    { path: '../../fonts/Amiri-700.woff2', weight: '700', style: 'normal' }
  ],
  variable: '--font-amiri',
  display: 'swap',
  preload: false
});

const kufi = localFont({
  src: [
    { path: '../../fonts/NotoKufiArabic-400.woff2', weight: '400', style: 'normal' },
    { path: '../../fonts/NotoKufiArabic-700.woff2', weight: '700', style: 'normal' }
  ],
  variable: '--font-kufi',
  display: 'swap',
  preload: false
});

export async function LocaleDocumentShell({
  locale,
  children
}: {
  locale: string;
  children: React.ReactNode;
}) {
  if (!routing.locales.includes(locale as (typeof routing.locales)[number])) notFound();
  setRequestLocale(locale);
  const dir = locale === 'ar' ? 'rtl' : 'ltr';
  const messages = await getMessages();

  return (
    <html
      lang={locale}
      dir={dir}
      className={locale === 'ar' ? `${kufi.variable} ${amiri.variable}` : `${jakarta.variable} ${instrument.variable}`}
    >
      <body className="bg-canvas text-ink antialiased">
        <NextIntlClientProvider messages={messages}>
          <JsonLd data={buildSiteGraphJsonLd(locale as (typeof routing.locales)[number])} />
          <CurrencyProvider>
            <FavoritesProvider>
              <SiteChrome>{children}</SiteChrome>
              <TivelaAdvisor />
              <MetaPixel />
            </FavoritesProvider>
          </CurrencyProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
