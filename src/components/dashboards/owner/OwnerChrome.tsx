'use client';

import { WorkspaceAppChrome } from '@/components/layout/WorkspaceAppChrome';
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
  return <WorkspaceAppChrome roleLabel={copy.eyebrow}>{children}</WorkspaceAppChrome>;
}
