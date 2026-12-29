'use client';

import { usePathname } from '@/i18n/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { ConciergeWidget } from '@/components/concierge/ConciergeWidget';
import { ScrollProgressBar } from '@/components/motion/ScrollProgressBar';

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const workspace = pathname.startsWith('/workspace');
  const home = pathname === '/';
  if (workspace) return <>{children}</>;
  return (
    <>
      <ScrollProgressBar tone="obsidian" />
      <Header />
      <main className={`min-h-screen ${home ? '' : 'pt-24 md:pt-28'}`}>{children}</main>
      <Footer />
      <ConciergeWidget />
    </>
  );
}
