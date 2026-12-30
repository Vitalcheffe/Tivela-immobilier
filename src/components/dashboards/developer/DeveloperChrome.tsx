'use client';

import { WorkspaceAppChrome } from '@/components/layout/WorkspaceAppChrome';
import { developerCopy } from './copy';
import type { DashLocale } from './locale';

export function DeveloperChrome({ locale, children }: { locale: DashLocale; children: React.ReactNode }) {
  const copy = developerCopy(locale);
  return <WorkspaceAppChrome roleLabel={copy.eyebrow}>{children}</WorkspaceAppChrome>;
}
