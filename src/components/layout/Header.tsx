'use client';

import { useEffect, useState } from 'react';
import { useLocale } from 'next-intl';
import { Link, usePathname, useRouter } from '@/i18n/navigation';
import { CURRENCIES } from '@/lib/constants';
import type { CurrencyCode } from '@/lib/types';
import { useCurrency } from '@/components/providers/CurrencyProvider';
import { TivelaLogo } from '@/components/brand/TivelaLogo';
import { Menu, X } from 'lucide-react';

const COPY = {
  fr: {
    home: 'Accueil',
    collection: 'Collection',
    sell: 'Vendre',
    agencies: 'Agences',
    workspace: 'Workspace',
    login: 'Connexion'
  },
  en: {
    home: 'Home',
    collection: 'Collection',
    sell: 'Sell',
    agencies: 'Agencies',
    workspace: 'Workspace',
    login: 'Sign in'
  },
  ar: {
    home: 'الرئيسية',
    collection: 'المجموعة',
    sell: 'بيع',
    agencies: 'الوكالات',
    workspace: 'المساحة',
    login: 'دخول'
  }
};

const NAV = [
  { href: '/', key: 'home' as const },
  { href: '/collection', key: 'collection' as const },
  { href: '/sell', key: 'sell' as const }
];

const NAV_RIGHT = [
  { href: '/agences', key: 'agencies' as const },
  { href: '/workspace', key: 'workspace' as const }
];

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  const { code, setCode } = useCurrency();
  const [open, setOpen] = useState(false);
  const t = COPY[locale];
  const home = pathname === '/';

  useEffect(() => setOpen(false), [pathname]);

  function switchLocale(next: 'fr' | 'en' | 'ar') {
    if (next === locale) return;
    const search = typeof window !== 'undefined' ? window.location.search : '';
    router.replace(pathname + search, { locale: next });
  }

  function isActive(href: string, key: string) {
    if (href === '/') return pathname === '/';
    if (key === 'agencies') return pathname.startsWith('/agences');
    if (key === 'workspace') return pathname.startsWith('/workspace');
    return pathname.startsWith(href);
  }

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-3 pt-3 md:px-6 md:pt-4">
      <div className="pointer-events-auto mx-auto flex max-w-[1180px] items-center justify-between gap-3">
        <div className="hidden items-center gap-1 rounded-full glass px-2 py-1.5 md:flex">
          {(['fr', 'en', 'ar'] as const).map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => switchLocale(l)}
              className={`rounded-full px-2 py-1 text-[11px] font-semibold uppercase ${l === locale ? 'bg-ink text-white' : 'text-ink/70'}`}
            >
              {l}
            </button>
          ))}
        </div>

        <nav
          className={`glass mx-auto flex items-center gap-1 rounded-full px-2 py-1.5 md:gap-2 md:px-3 ${home ? '' : ''}`}
          aria-label="Principal"
        >
          <button type="button" className="grid h-9 w-9 place-items-center rounded-full lg:hidden" onClick={() => setOpen((v) => !v)} aria-label="Menu">
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
          <div className="hidden items-center lg:flex">
            {NAV.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                className={`rounded-full px-3 py-1.5 text-[13px] font-medium ${isActive(item.href, item.key) ? 'bg-white text-ink shadow-sm' : 'text-ink/70 hover:text-ink'}`}
              >
                {t[item.key]}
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
                className={`rounded-full px-3 py-1.5 text-[13px] font-medium ${isActive(item.href, item.key) ? 'bg-white text-ink shadow-sm' : 'text-ink/70 hover:text-ink'}`}
              >
                {t[item.key]}
              </Link>
            ))}
          </div>
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <select
            value={code}
            onChange={(e) => setCode(e.target.value as CurrencyCode)}
            className="input !w-auto !rounded-full !py-1.5 !ps-3 text-xs font-semibold glass !bg-white/60"
            aria-label="Currency"
          >
            {CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>{c.label}</option>
            ))}
          </select>
          <Link href="/login" className="rounded-full bg-ink px-3.5 py-2 text-[12px] font-semibold text-white">
            {t.login}
          </Link>
        </div>
      </div>

      {open ? (
        <div className="pointer-events-auto mx-auto mt-2 max-w-[1180px] rounded-[28px] glass p-4 lg:hidden">
          <div className="flex flex-col gap-2">
            {[...NAV, ...NAV_RIGHT, { href: '/login', key: 'login' as const }].map((item) => (
              <Link key={item.key} href={item.href} className="rounded-2xl px-3 py-2 text-sm font-medium">
                {t[item.key]}
              </Link>
            ))}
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
