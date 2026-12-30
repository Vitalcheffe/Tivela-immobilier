'use client';

import { usePathname } from '@/i18n/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { ScrollProgressBar } from '@/components/motion/ScrollProgressBar';

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const workspaceApp = pathname.startsWith('/workspace/');
  const home = pathname === '/';
  if (workspaceApp) return <>{children}</>;
  return (
    <>
      <ScrollProgressBar tone="obsidian" />
      <Header />
      <main className={`min-h-screen pb-28 ${home ? '' : 'pt-24 md:pt-28'}`}>{children}</main>
      <Footer />
    </>
  );
}
