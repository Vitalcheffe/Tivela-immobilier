'use client';

import { usePathname } from '@/i18n/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { ConciergeWidget } from '@/components/concierge/ConciergeWidget';

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const workspace = pathname.startsWith('/workspace');
  if (workspace) return <>{children}</>;
  return (
    <>
      <Header />
      <main className="min-h-screen">{children}</main>
      <Footer />
      <ConciergeWidget />
    </>
  );
}
