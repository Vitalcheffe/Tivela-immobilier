'use client';

import type { DashLocale } from './locale';

export function DeveloperChrome({ children }: { locale: DashLocale; children: React.ReactNode }) {
  return <>{children}</>;
}
