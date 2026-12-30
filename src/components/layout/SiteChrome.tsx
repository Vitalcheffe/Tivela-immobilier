'use client';

import { usePathname } from '@/i18n/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { ScrollProgressBar } from '@/components/motion/ScrollProgressBar';

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const workspaceApp = pathname.startsWith('/workspace/');
  const home = pathname === '/';
  const carte = pathname === '/carte';
  if (workspaceApp) return <>{children}</>;
  return (
    <>
      {carte ? null : <ScrollProgressBar tone="obsidian" />}
      <Header />
      <main className={carte ? 'h-[100dvh] overflow-hidden' : `min-h-screen pb-28 ${home ? '' : 'pt-24 md:pt-28'}`}>{children}</main>
      {carte ? null : <Footer />}
    </>
  );
}
