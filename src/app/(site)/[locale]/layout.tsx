import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import localFont from 'next/font/local';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import { CurrencyProvider } from '@/components/providers/CurrencyProvider';
import { FavoritesProvider } from '@/components/providers/FavoritesProvider';
import { SiteChrome } from '@/components/layout/SiteChrome';
import { buildMetadata, buildSiteGraphJsonLd } from '@/lib/seo';
import { JsonLd } from '@/components/ui/JsonLd';
import { MetaPixel } from '@/components/analytics/MetaPixel';
import { TivelaAdvisor } from '@/components/advisor/TivelaAdvisor';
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
  const t = await getTranslations({ locale, namespace: 'nav' });
  return buildMetadata({
    title: `Tivela Immobilier — ${t('home')}`,
    description:
      'Marketplace immobilière Maroc ↔ Émirats Arabes Unis : achat, off-plan, investissement et studio IA. Casablanca, Marrakech, Dubaï, Abu Dhabi, Ras Al Khaimah, Charjah.',
    path: '',
    locale: locale as (typeof routing.locales)[number]
  });
}

export default async function SiteLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!routing.locales.includes(locale as (typeof routing.locales)[number])) notFound();
  setRequestLocale(locale);
  const dir = locale === 'ar' ? 'rtl' : 'ltr';
  const messages = await getMessages();

  return (
    <html lang={locale} dir={dir} className={`${jakarta.variable} ${instrument.variable} ${amiri.variable} ${kufi.variable}`}>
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
