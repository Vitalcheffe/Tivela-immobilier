'use client';

import { usePathname } from '@/i18n/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { ScrollProgressBar } from '@/components/motion/ScrollProgressBar';
import { DevCatalogBanner } from '@/components/layout/DevCatalogBanner';

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const workspaceApp = pathname.startsWith('/workspace/');
  const home = pathname === '/';
  const carte = pathname === '/carte';
  const devBanner = process.env.NODE_ENV === 'development';
  if (workspaceApp) return <>{children}</>;
  return (
    <>
      {carte ? null : <ScrollProgressBar tone="obsidian" />}
      <Header />
      {devBanner ? (
        <div className="fixed inset-x-0 top-[64px] z-[49] md:top-[72px]">
          <DevCatalogBanner visible />
        </div>
      ) : null}
      <main className={carte ? 'h-[100dvh] overflow-hidden' : `min-h-screen pb-28 ${home ? (devBanner ? 'pt-8' : '') : devBanner ? 'pt-32 md:pt-36' : 'pt-24 md:pt-28'}`}>{children}</main>
      {carte ? null : <Footer />}
    </>
  );
}
