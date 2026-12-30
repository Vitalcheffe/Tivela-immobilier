import localFont from 'next/font/local';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import { AdminOsShell } from '@/components/admin/AdminOsShell';
import '@/styles/globals.css';
import '@/components/workspace-os/workspace-os.css';

const jakarta = localFont({
  src: [
    { path: '../../../fonts/PlusJakartaSans-400.ttf', weight: '400', style: 'normal' },
    { path: '../../../fonts/PlusJakartaSans-600.ttf', weight: '600', style: 'normal' },
    { path: '../../../fonts/PlusJakartaSans-700.ttf', weight: '700', style: 'normal' }
  ],
  variable: '--font-jakarta',
  display: 'swap'
});

export const metadata = {
  title: 'Tivela Admin — Command Center',
  robots: { index: false, follow: false }
};

export const dynamic = 'force-dynamic';

export default async function LocaleAdminLayout({ children }: { children: React.ReactNode }) {
  const authed = await isAdminAuthenticated();

  return (
    <html lang="fr" dir="ltr" className={jakarta.variable}>
      <body className="bg-[#EEF1F5] text-[#111114] antialiased">
        {authed ? <AdminOsShell>{children}</AdminOsShell> : children}
      </body>
    </html>
  );
}
