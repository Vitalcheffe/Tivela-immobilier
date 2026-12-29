import { Suspense } from 'react';
import { setRequestLocale } from 'next-intl/server';
import { WorkspaceApp } from '@/components/workspace/WorkspaceApp';
import type { Locale } from '@/i18n/routing';

export default async function WorkspacePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  return (
    <Suspense fallback={<div className="p-8 text-sm text-muted">…</div>}>
      <WorkspaceApp locale={locale} />
    </Suspense>
  );
}
