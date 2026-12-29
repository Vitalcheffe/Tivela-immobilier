'use client';

import { useEffect, useState } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { Link, usePathname, useRouter } from '@/i18n/navigation';
import { CURRENCIES } from '@/lib/constants';
import type { CurrencyCode } from '@/lib/types';
import { useCurrency } from '@/components/providers/CurrencyProvider';
import { Heart, Menu, X } from 'lucide-react';
import { useFavorites } from '@/components/providers/FavoritesProvider';

const NAV = [
  { href: '/collection?intent=sale', key: 'buy' },
  { href: '/collection?intent=off_plan', key: 'offplan' },
  { href: '/collection?city=dubai&intent=off_plan', key: 'invest' },
  { href: '/collection?intent=rent', key: 'rent' },
  { href: '/marche', key: 'market' },
  { href: '/studio', key: 'studio' }
] as const;

const LOCALES: { code: 'fr' | 'en' | 'ar'; label: string }[] = [
  { code: 'fr', label: 'FR' },
  { code: 'en', label: 'EN' },
  { code: 'ar', label: 'AR' }
];

export function Header() {
  const t = useTranslations('nav');
  const pathname = usePathname();
  const router = useRouter();
  const locale = useLocale();
  const { code, setCode } = useCurrency();
  const { ids } = useFavorites();
  const [open, setOpen] = useState(false);
  const isHome = pathname === '/';

  useEffect(() => setOpen(false), [pathname]);

  function switchLocale(next: 'fr' | 'en' | 'ar') {
    if (next === locale) return;
    const search = typeof window !== 'undefined' ? window.location.search : '';
    router.replace(pathname + search, { locale: next });
  }

  return (
    <header className={`sticky top-0 z-50 border-b border-line ${isHome ? 'bg-white/95 backdrop-blur' : 'bg-white'}`}>
      <div className="max-w-site mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 shrink-0" aria-label="Tivela Immobilier">
          <span className="w-8 h-8 rounded-lg bg-brand text-white grid place-items-center font-bold text-sm">T</span>
          <span className="font-display text-lg font-bold tracking-tight">Tivela</span>
        </Link>

        <nav className="hidden xl:flex items-center gap-5" aria-label="Principal">
          {NAV.map((item) => (
            <Link key={item.key} href={item.href} className="text-sm font-medium text-ink/80 hover:text-brand">
              {t(item.key)}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 md:gap-3">
          <div className="hidden sm:flex items-center rounded-lg border border-line overflow-hidden">
            {LOCALES.map((l) => (
              <button
                key={l.code}
                onClick={() => switchLocale(l.code)}
                className={`px-2 py-1.5 text-[11px] font-semibold ${l.code === locale ? 'bg-brand text-white' : 'text-muted hover:text-ink'}`}
              >
                {l.label}
              </button>
            ))}
          </div>

          <label className="hidden md:block">
            <span className="sr-only">Currency</span>
            <select value={code} onChange={(e) => setCode(e.target.value as CurrencyCode)} className="input !py-1.5 !w-auto text-xs font-semibold">
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
          </label>

          <Link href="/collection?saved=1" className="relative p-2 rounded-lg hover:bg-surface" aria-label={t('saved')}>
            <Heart size={18} />
            {ids.length > 0 ? (
              <span className="absolute -top-0.5 -end-0.5 min-w-4 h-4 px-1 rounded-full bg-brand text-white text-[10px] grid place-items-center">
                {ids.length}
              </span>
            ) : null}
          </Link>

          <Link href="/contact" className="hidden lg:inline-flex btn-primary !py-2 !px-4 text-sm">
            {t('cta')}
          </Link>

          <button className="xl:hidden p-2" onClick={() => setOpen((v) => !v)} aria-label={open ? 'Close' : 'Menu'}>
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {open ? (
        <div className="xl:hidden border-t border-line bg-white px-4 py-4 space-y-3">
          {NAV.map((item) => (
            <Link key={item.key} href={item.href} className="block text-sm font-medium py-1">
              {t(item.key)}
            </Link>
          ))}
          <div className="flex gap-2 pt-2">
            {LOCALES.map((l) => (
              <button key={l.code} onClick={() => switchLocale(l.code)} className={`px-3 py-1.5 rounded-lg border text-xs ${l.code === locale ? 'bg-brand text-white border-brand' : 'border-line'}`}>
                {l.label}
              </button>
            ))}
          </div>
          <div className="flex gap-2">
            {CURRENCIES.map((c) => (
              <button key={c.code} onClick={() => setCode(c.code)} className={`px-3 py-1.5 rounded-lg border text-xs ${c.code === code ? 'border-brand text-brand' : 'border-line'}`}>
                {c.label}
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </header>
  );
}
