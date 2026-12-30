'use client';

import { WorkspaceShell } from '@/components/workspace-os/WorkspaceShell';
import { osCopy } from '@/components/workspace-os/copy';
import { ownerCopy } from './copy';
import type { DashLocale } from './locale';

export function OwnerChrome({
  locale,
  children
}: {
  locale: DashLocale;
  children: React.ReactNode;
}) {
  const copy = ownerCopy(locale);
  const os = osCopy(locale);
  return (
    <WorkspaceShell
      locale={locale}
      roleLabel={os.owner}
      activeId="home"
      nav={[
        { id: 'home', label: os.dashboard, href: '/workspace/proprietaire' },
        { id: 'estimate', label: copy.workspaceAccent, href: '/workspace/proprietaire' },
        { id: 'map', label: os.map, href: '/carte' },
        { id: 'site', label: os.site, href: '/' }
      ]}
    >
      {children}
    </WorkspaceShell>
  );
}
