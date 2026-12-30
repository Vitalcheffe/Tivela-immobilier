'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { asDevLocale } from '@/components/developments/plan-math';
import { DETAIL_COPY } from '@/components/developments/copy';

export function ProgrammeNotFoundView() {
  const pathname = usePathname() || '/fr/programmes';
  const locale = asDevLocale(pathname.split('/').filter(Boolean)[0] ?? 'fr');
  const t = DETAIL_COPY[locale];

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-6 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">Tivela</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight">{t.missing}</h1>
      <p className="mt-3 text-sm text-muted">{t.missingBody}</p>
      <Link href={`/${locale}/programmes`} className="btn-primary mt-8">
        {t.back}
      </Link>
    </div>
  );
}
