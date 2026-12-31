'use client';

import { useLocale, useTranslations } from 'next-intl';
import { Link, usePathname, useRouter } from '@/i18n/navigation';
import { CURRENCIES } from '@/lib/constants';
import type { CurrencyCode } from '@/lib/types';
import { useCurrency } from '@/components/providers/CurrencyProvider';
import { TivelaLogo } from '@/components/brand/TivelaLogo';
import { NotificationBell } from '@/components/dashboards/shared/NotificationBell';

export function WorkspaceAppChrome({
  children,
  roleLabel
}: {
  children: React.ReactNode;
  roleLabel?: string;
}) {
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations('nav');
  const { code, setCode } = useCurrency();

  function switchLocale(next: 'fr' | 'en' | 'ar') {
    if (next === locale) return;
    const search = typeof window !== 'undefined' ? window.location.search : '';
    router.replace(pathname + search, { locale: next });
  }

  return (
    <div className="min-h-screen overflow-x-clip bg-canvas text-ink">
      <header className="pointer-events-none sticky top-0 z-40 px-3 md:px-6 md:pt-4" style={{ paddingTop: 'max(0.75rem, env(safe-area-inset-top))' }}>
        <div className="pointer-events-auto mx-auto flex max-w-[1180px] items-center justify-between gap-3">
          <div className="glass flex items-center gap-1 rounded-full px-2 py-1.5">
            {(['fr', 'en', 'ar'] as const).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => switchLocale(l)}
                className={`grid min-h-11 min-w-11 place-items-center rounded-full text-[11px] font-semibold uppercase ${l === locale ? 'bg-ink text-white' : 'text-ink/70'}`}
              >
                {l}
              </button>
            ))}
          </div>
          <Link href="/" className="glass grid h-11 w-11 place-items-center rounded-full" aria-label="Tivela">
            <TivelaLogo variant="mark" size="sm" theme="light" />
          </Link>
          <div className="flex items-center gap-2">
            {roleLabel ? <span className="glass hidden rounded-full px-3 py-2 text-[12px] font-semibold md:inline">{roleLabel}</span> : null}
            <NotificationBell locale={locale} />
            <select
              value={code}
              onChange={(e) => setCode(e.target.value as CurrencyCode)}
              className="input !w-auto !rounded-full !py-1.5 !ps-3 text-xs font-semibold glass !bg-white/60"
              aria-label={t('currency')}
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
            <Link href="/" className="rounded-full bg-ink px-3.5 py-2 text-[12px] font-semibold text-white">
              {locale === 'en' ? 'Site' : locale === 'ar' ? 'الموقع' : 'Site'}
            </Link>
          </div>
        </div>
      </header>
      <div className="pt-4">{children}</div>
    </div>
  );
}
