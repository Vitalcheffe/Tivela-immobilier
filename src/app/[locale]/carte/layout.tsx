import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import localFont from 'next/font/local';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import { CurrencyProvider } from '@/components/providers/CurrencyProvider';
import { FavoritesProvider } from '@/components/providers/FavoritesProvider';
import { SiteChrome } from '@/components/layout/SiteChrome';
import { MetaPixel } from '@/components/analytics/MetaPixel';
import { TivelaAdvisor } from '@/components/advisor/TivelaAdvisor';
import { COPY } from '@/components/map/copy';
import type { CarteLocale } from '@/components/map/zones';
import '@/styles/globals.css';

const jakarta = localFont({
  src: [
    { path: '../../../fonts/PlusJakartaSans-300.ttf', weight: '300', style: 'normal' },
    { path: '../../../fonts/PlusJakartaSans-400.ttf', weight: '400', style: 'normal' },
    { path: '../../../fonts/PlusJakartaSans-500.ttf', weight: '500', style: 'normal' },
    { path: '../../../fonts/PlusJakartaSans-600.ttf', weight: '600', style: 'normal' },
    { path: '../../../fonts/PlusJakartaSans-700.ttf', weight: '700', style: 'normal' }
  ],
  variable: '--font-jakarta',
  display: 'swap'
});

const instrument = localFont({
  src: [
    { path: '../../../fonts/InstrumentSerif-Regular.ttf', weight: '400', style: 'normal' },
    { path: '../../../fonts/InstrumentSerif-Italic.ttf', weight: '400', style: 'italic' }
  ],
  variable: '--font-instrument',
  display: 'swap'
});

const amiri = localFont({
  src: [
    { path: '../../../fonts/Amiri-400.ttf', weight: '400', style: 'normal' },
    { path: '../../../fonts/Amiri-Italic.ttf', weight: '400', style: 'italic' },
    { path: '../../../fonts/Amiri-700.ttf', weight: '700', style: 'normal' }
  ],
  variable: '--font-amiri',
  display: 'swap'
});

const kufi = localFont({
  src: [
    { path: '../../../fonts/NotoKufiArabic-300.ttf', weight: '300', style: 'normal' },
    { path: '../../../fonts/NotoKufiArabic-400.ttf', weight: '400', style: 'normal' },
    { path: '../../../fonts/NotoKufiArabic-500.ttf', weight: '500', style: 'normal' },
    { path: '../../../fonts/NotoKufiArabic-700.ttf', weight: '700', style: 'normal' }
  ],
  variable: '--font-kufi',
  display: 'swap'
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = (routing.locales.includes(locale as CarteLocale) ? locale : 'fr') as CarteLocale;
  return { title: COPY[loc].metaTitle };
}

export default async function CarteLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!routing.locales.includes(locale as CarteLocale)) notFound();
  setRequestLocale(locale);
  const dir = locale === 'ar' ? 'rtl' : 'ltr';
  const messages = await getMessages();

  return (
    <html lang={locale} dir={dir} className={`${jakarta.variable} ${instrument.variable} ${amiri.variable} ${kufi.variable}`}>
      <body className="bg-[#FAF9F6] text-[#111111] antialiased">
        <NextIntlClientProvider messages={messages}>
          <CurrencyProvider>
            <FavoritesProvider>
              <SiteChrome>
                <div className="tivela-carte-shell -mt-6 md:-mt-8">{children}</div>
              </SiteChrome>
              <TivelaAdvisor />
              <MetaPixel />
            </FavoritesProvider>
          </CurrencyProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
