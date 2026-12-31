'use client';

import { usePathname } from '@/i18n/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { MobileTabBar } from '@/components/layout/MobileTabBar';
import { ScrollProgressBar } from '@/components/motion/ScrollProgressBar';
import { DevCatalogBanner } from '@/components/layout/DevCatalogBanner';

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const workspaceApp = pathname.startsWith('/workspace/');
  const home = pathname === '/';
  const carte = pathname === '/carte';
  const authShell = ['/login', '/signup', '/forgot-password', '/reset-password', '/confirm-email'].some(
    (path) => pathname === path || pathname.startsWith(`${path}/`)
  );
  const devBanner = process.env.NODE_ENV === 'development';
  if (workspaceApp) return <>{children}</>;
  return (
    <>
      {carte ? null : <ScrollProgressBar tone="obsidian" />}
      {authShell ? null : <Header />}
      {devBanner ? (
        <div className="fixed inset-x-0 z-[49]" style={{ top: 'calc(3.85rem + env(safe-area-inset-top))' }}>
          <DevCatalogBanner visible />
        </div>
      ) : null}
      <main
        className={
          carte
            ? 'h-[100dvh] overflow-hidden pb-[calc(3.75rem+env(safe-area-inset-bottom))] md:pb-0'
            : `min-h-screen pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:pb-28 ${
                home ? (devBanner ? 'pt-10' : '') : authShell ? '' : devBanner ? 'pt-36 md:pt-36' : 'pt-[4.75rem] md:pt-28'
              }`
        }
      >
        {children}
      </main>
      {carte || authShell ? null : <Footer />}
      {authShell ? null : <MobileTabBar />}
    </>
  );
}
