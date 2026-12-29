import { NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { routing } from '@/i18n/routing';
import { AdminNav } from './AdminNav';
import '@/styles/globals.css';

export const metadata = {
  title: 'Tivela Admin — Console',
  robots: { index: false, follow: false }
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const locale = routing.defaultLocale;
  setRequestLocale(locale);
  const messages = await getMessages({ locale });

  return (
    <html lang={locale} dir="ltr">
      <body className="bg-obsidian text-alabaster antialiased">
        <NextIntlClientProvider locale={locale} messages={messages}>
          <div className="min-h-screen bg-obsidian text-alabaster">
            <AdminNav />
            <main className="max-w-[1400px] mx-auto px-5 md:px-8 py-8">{children}</main>
          </div>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
