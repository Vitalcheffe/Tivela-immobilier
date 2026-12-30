'use client';

import { Link, usePathname, useRouter } from '@/i18n/navigation';
import { TivelaLogo } from '@/components/brand/TivelaLogo';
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
  const pathname = usePathname();
  const router = useRouter();

  function switchLocale(next: DashLocale) {
    if (next === locale) return;
    const search = typeof window !== 'undefined' ? window.location.search : '';
    router.replace(pathname + search, { locale: next });
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#111111]">
      <header className="sticky top-0 z-40 border-b border-[#E7E3DC] bg-[#FAF9F6]/92 backdrop-blur">
        <div className="mx-auto flex max-w-[1180px] items-center justify-between gap-3 px-4 py-3 md:px-6">
          <Link href="/" className="flex items-center gap-3" aria-label="Tivela">
            <TivelaLogo variant="lockup" theme="light" size="sm" />
          </Link>
          <div className="flex items-center gap-2">
            <div className="flex rounded-full border border-[#E7E3DC] bg-white p-0.5" role="group" aria-label={copy.locale}>
              {(['fr', 'en', 'ar'] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => switchLocale(l)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] ${
                    l === locale ? 'bg-[#111111] text-white' : 'text-[#736E66]'
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
            <Link
              href="/pour-proprietaires"
              className="hidden rounded-full border border-[#E7E3DC] bg-white px-3 py-1.5 text-xs font-semibold text-[#111111] sm:inline-flex"
            >
              {copy.backSite}
            </Link>
          </div>
        </div>
      </header>
      {children}
    </div>
  );
}
