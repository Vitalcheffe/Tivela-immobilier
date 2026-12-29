import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import localFont from 'next/font/local';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import { CurrencyProvider } from '@/components/providers/CurrencyProvider';
import { LenisProvider } from '@/components/providers/LenisProvider';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { ConciergeWidget } from '@/components/concierge/ConciergeWidget';
import { buildMetadata } from '@/lib/seo';
import '@/styles/globals.css';

// Polices self-hostées (next/font/local) — zéro requête externe, Core Web Vitals optimisés.
const cormorant = localFont({
  src: [
    { path: '../../../fonts/CormorantGaramond-300.ttf', weight: '300', style: 'normal' },
    { path: '../../../fonts/CormorantGaramond-400.ttf', weight: '400', style: 'normal' },
    { path: '../../../fonts/CormorantGaramond-500.ttf', weight: '500', style: 'normal' },
    { path: '../../../fonts/CormorantGaramond-600.ttf', weight: '600', style: 'normal' },
    { path: '../../../fonts/CormorantGaramond-700.ttf', weight: '700', style: 'normal' }
  ],
  variable: '--font-cormorant',
  display: 'swap'
});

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

const amiri = localFont({
  src: [
    { path: '../../../fonts/Amiri-400.ttf', weight: '400', style: 'normal' },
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
    description: 'Plateforme immobilière ultra-luxe & studio de commercialisation augmenté à l\'IA. Casablanca ↔ Dubaï.',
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
    <html lang={locale} dir={dir} className={`${cormorant.variable} ${jakarta.variable} ${amiri.variable} ${kufi.variable}`}>
      <body className="bg-obsidian text-alabaster antialiased">
        <NextIntlClientProvider messages={messages}>
          <CurrencyProvider>
            <LenisProvider>
              <Header />
              <main className="pt-16 md:pt-[74px] min-h-screen">{children}</main>
              <Footer />
              <ConciergeWidget />
            </LenisProvider>
          </CurrencyProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
