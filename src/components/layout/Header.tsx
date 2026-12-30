'use client';

import { useEffect, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Link, usePathname, useRouter } from '@/i18n/navigation';
import { CURRENCIES } from '@/lib/constants';
import { PRODUCT_NAV } from '@/lib/nav';
import type { CurrencyCode } from '@/lib/types';
import { useCurrency } from '@/components/providers/CurrencyProvider';
import { TivelaLogo } from '@/components/brand/TivelaLogo';
import { Menu, X } from 'lucide-react';

const NAV_SPLIT = Math.ceil(PRODUCT_NAV.length / 2);
const NAV_LEFT = PRODUCT_NAV.slice(0, NAV_SPLIT);
const NAV_RIGHT = PRODUCT_NAV.slice(NAV_SPLIT);

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  const t = useTranslations('nav');
  const { code, setCode } = useCurrency();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  function switchLocale(next: 'fr' | 'en' | 'ar') {
    if (next === locale) return;
    const search = typeof window !== 'undefined' ? window.location.search : '';
    router.replace(pathname + search, { locale: next });
  }

  function isActive(href: string) {
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-2 pt-3 md:px-6 md:pt-4">
      <div className="pointer-events-auto mx-auto flex max-w-[1180px] items-center justify-between gap-1.5 md:gap-3">
        <div className="flex shrink-0 items-center gap-0.5 rounded-full glass !bg-white px-1.5 py-1.5 md:gap-1 md:px-2">
          {(['fr', 'en', 'ar'] as const).map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => switchLocale(l)}
              className={`rounded-full px-1.5 py-1 text-[10px] font-semibold uppercase md:px-2 md:text-[11px] ${l === locale ? 'bg-ink text-white' : 'text-ink/70'}`}
            >
              {l}
            </button>
          ))}
        </div>

        <nav className="glass !bg-white mx-auto flex items-center gap-1 rounded-full px-2 py-1.5 md:gap-2 md:px-3" aria-label={t('menu')}>
          <button type="button" className="grid h-9 w-9 place-items-center rounded-full lg:hidden" onClick={() => setOpen((v) => !v)} aria-label={t('menu')}>
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
          <div className="hidden items-center lg:flex">
            {NAV_LEFT.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                className={`rounded-full px-2 py-1.5 text-[12px] font-medium xl:px-2.5 xl:text-[13px] ${isActive(item.href) ? 'bg-white text-ink shadow-sm' : 'text-ink/70 hover:text-ink'}`}
              >
                {t(item.key)}
              </Link>
            ))}
          </div>
          <Link href="/" aria-label="Tivela" className="mx-1 grid h-9 w-9 place-items-center text-ink">
            <TivelaLogo variant="mark" size="sm" theme="light" />
          </Link>
          <div className="hidden items-center lg:flex">
            {NAV_RIGHT.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                className={`rounded-full px-2 py-1.5 text-[12px] font-medium xl:px-2.5 xl:text-[13px] ${isActive(item.href) ? 'bg-white text-ink shadow-sm' : 'text-ink/70 hover:text-ink'}`}
              >
                {t(item.key)}
              </Link>
            ))}
          </div>
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 md:gap-2">
          <select
            value={code}
            onChange={(e) => setCode(e.target.value as CurrencyCode)}
            className="input !w-auto max-w-[4.6rem] !rounded-full !py-1.5 !ps-2 text-[11px] font-semibold glass !bg-white md:max-w-none md:!ps-3 md:text-xs"
            aria-label={t('currency')}
          >
            {CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>{c.label}</option>
            ))}
          </select>
          <Link href="/login" className="whitespace-nowrap rounded-full bg-ink px-2.5 py-2 text-[11px] font-semibold text-white md:px-3.5 md:text-[12px]">
            {t('login')}
          </Link>
        </div>
      </div>

      {open ? (
        <div className="pointer-events-auto mx-auto mt-2 max-w-[1180px] rounded-[28px] glass p-4 lg:hidden">
          <div className="flex flex-col gap-2">
            {PRODUCT_NAV.map((item) => (
              <Link key={item.key} href={item.href} className={`rounded-2xl px-3 py-2 text-sm font-medium ${isActive(item.href) ? 'bg-white' : ''}`}>
                {t(item.key)}
              </Link>
            ))}
            <Link href="/login" className="rounded-2xl px-3 py-2 text-sm font-medium">
              {t('login')}
            </Link>
            <div className="mt-2 flex items-center gap-2">
              {(['fr', 'en', 'ar'] as const).map((l) => (
                <button key={l} type="button" onClick={() => switchLocale(l)} className={`rounded-full px-3 py-1 text-xs font-semibold uppercase ${l === locale ? 'bg-ink text-white' : 'bg-white'}`}>
                  {l}
                </button>
              ))}
              <select value={code} onChange={(e) => setCode(e.target.value as CurrencyCode)} className="input !w-auto !py-1.5 text-xs">
                {CURRENCIES.map((c) => <option key={c.code} value={c.code}>{c.label}</option>)}
              </select>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
