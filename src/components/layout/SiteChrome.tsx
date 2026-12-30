'use client';

import { usePathname } from '@/i18n/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { ScrollProgressBar } from '@/components/motion/ScrollProgressBar';
import { CommandPalette } from '@/components/layout/CommandPalette';
import { MobileDock } from '@/components/layout/MobileDock';

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const workspace = pathname.startsWith('/workspace');
  const home = pathname === '/';
  if (workspace) return <>{children}</>;
  return (
    <>
      <ScrollProgressBar tone="obsidian" />
      <Header />
      <main className={`min-h-screen pb-24 md:pb-0 ${home ? '' : 'pt-24 md:pt-28'}`}>{children}</main>
      <Footer />
      <CommandPalette />
      <MobileDock />
    </>
  );
}
