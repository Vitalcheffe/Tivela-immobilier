import localFont from 'next/font/local';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import { AdminNav } from './AdminNav';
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

export const metadata = {
  title: 'Tivela Admin — Console',
  robots: { index: false, follow: false }
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const authed = await isAdminAuthenticated();

  return (
    <html lang="fr" dir="ltr" className={jakarta.variable}>
      <body className="bg-surface text-ink antialiased">
        {authed ? (
          <div className="min-h-screen">
            <AdminNav />
            <main className="max-w-[1400px] mx-auto px-5 md:px-8 py-8">{children}</main>
          </div>
        ) : (
          children
        )}
      </body>
    </html>
  );
}
