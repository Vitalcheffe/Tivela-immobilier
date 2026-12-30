'use client';

import { WorkspaceShell } from '@/components/workspace-os/WorkspaceShell';
import { osCopy } from '@/components/workspace-os/copy';
import type { DashLocale } from './locale';

export function OwnerChrome({
  locale,
  children
}: {
  locale: DashLocale;
  children: React.ReactNode;
}) {
  const os = osCopy(locale);
  return (
    <WorkspaceShell
      locale={locale}
      roleLabel={os.owner}
      activeId="home"
      nav={[
        { id: 'home', label: os.dashboard, href: '/workspace/proprietaire', icon: 'grid' },
        { id: 'sale', label: os.owner, href: '/workspace/proprietaire', icon: 'work' },
        { id: 'map', label: os.map, href: '/carte', icon: 'folder' },
        { id: 'site', label: os.site, href: '/', icon: 'building' }
      ]}
    >
      {children}
    </WorkspaceShell>
  );
}
