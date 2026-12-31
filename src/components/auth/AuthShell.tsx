'use client';

import { useEffect } from 'react';
import { useLocale } from 'next-intl';
import { Link, usePathname, useRouter } from '@/i18n/navigation';
import { authCopy } from './copy';
import { AuthVisualPanel } from './AuthVisualPanel';

export function AuthShell({ children }: { children: React.ReactNode }) {
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  const copy = authCopy(locale);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const prevHtml = html.style.overflow;
    const prevBody = body.style.overflow;
    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    return () => {
      html.style.overflow = prevHtml;
      body.style.overflow = prevBody;
    };
  }, []);

  function switchLocale(next: 'fr' | 'en' | 'ar') {
    if (next === locale) return;
    const search = typeof window !== 'undefined' ? window.location.search : '';
    router.replace(pathname + search, { locale: next });
  }

  return (
    <div className="fixed inset-0 z-[80] overflow-y-auto bg-[#F7F5F1] text-ink md:overflow-hidden">
      <div className="grid min-h-full md:h-full md:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
        <AuthVisualPanel copy={copy} />
        <div className="flex min-h-full flex-col md:h-full md:overflow-y-auto">
          <AuthVisualPanel copy={copy} compact />
          <div className="flex items-center justify-between gap-3 px-5 pt-5 md:px-10 md:pt-6">
            <Link href="/" className="text-sm font-medium text-muted hover:text-ink">
              {copy.back}
            </Link>
            <div className="flex items-center gap-1 rounded-full bg-white/80 p-1 shadow-card" aria-label={copy.localeLabel}>
              {(['fr', 'en', 'ar'] as const).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => switchLocale(item)}
                  className={`grid min-h-11 min-w-11 place-items-center rounded-full text-[11px] font-semibold uppercase ${item === locale ? 'bg-ink text-white' : 'text-muted hover:text-ink'}`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
          <div className="mx-auto flex w-full max-w-[520px] flex-1 flex-col px-5 py-6 md:px-10 md:py-5">{children}</div>
        </div>
      </div>
    </div>
  );
}
