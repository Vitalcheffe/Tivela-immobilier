'use client';

import { useEffect, useState } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { Link, usePathname, useRouter } from '@/i18n/navigation';
import { CURRENCIES } from '@/lib/constants';
import type { CurrencyCode } from '@/lib/types';
import { useCurrency } from '@/components/providers/CurrencyProvider';
import { Menu, X } from 'lucide-react';

const NAV = [
  { href: '/', key: 'home' },
  { href: '/collection', key: 'collection' },
  { href: '/marche', key: 'market' },
  { href: '/studio', key: 'studio' },
  { href: '/contact', key: 'contact' }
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
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  function switchLocale(next: 'fr' | 'en' | 'ar') {
    if (next === locale) return;
    const search = typeof window !== 'undefined' ? window.location.search : '';
    router.replace(pathname + search, { locale: next });
  }

  const solid = scrolled || open;

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-700 ${
        solid ? 'bg-obsidian/90 backdrop-blur-md border-b border-limestone/10' : 'bg-transparent'
      }`}
    >
      <div className="max-w-editorial mx-auto px-5 md:px-8 h-16 md:h-[74px] flex items-center justify-between gap-6">
        <Link href="/" className="group flex items-center gap-3" aria-label="Tivela Immobilier">
          {/* Monogramme architectural */}
          <svg width="30" height="30" viewBox="0 0 64 64" className="shrink-0" aria-hidden="true">
            <rect width="64" height="64" rx="7" className="fill-charcoal-2" />
            <rect x="14" y="15" width="36" height="2.5" className="fill-brass transition-opacity duration-500 group-hover:opacity-80" />
            <rect x="30.75" y="15" width="2.5" height="30" className="fill-brass" />
            <rect x="26" y="49" width="12" height="2.5" className="fill-brass-deep" opacity="0.55" />
          </svg>
          <span className="flex items-baseline gap-2">
            <span className="font-display text-[21px] md:text-[23px] tracking-[0.1em] text-alabaster">
              TIVELA
            </span>
            <span className="hidden sm:block text-[9.5px] uppercase tracking-luxe text-brass">
              Immobilier
            </span>
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-8" aria-label="Principal">
          {NAV.map((item) => {
            const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
            return (
              <Link
                key={item.key}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`link-quiet text-[12.5px] uppercase tracking-[0.16em] font-medium transition-colors duration-300 ${
                  active ? 'text-brass' : 'text-alabaster/80 hover:text-alabaster'
                }`}
              >
                {t(item.key)}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 md:gap-4">
          <div className="flex items-center rounded-[3px] border border-limestone/15 overflow-hidden">
            {LOCALES.map((l) => (
              <button
                key={l.code}
                onClick={() => switchLocale(l.code)}
                className={`px-2.5 py-1.5 text-[11px] tracking-[0.14em] transition-colors duration-300 ${
                  l.code === locale ? 'bg-brass text-obsidian font-semibold' : 'text-slate hover:text-alabaster'
                }`}
                aria-label={l.code}
              >
                {l.label}
              </button>
            ))}
          </div>

          <label className="hidden md:block relative">
            <span className="sr-only">Currency</span>
            <select
              value={code}
              onChange={(e) => setCode(e.target.value as CurrencyCode)}
              className="bg-transparent border border-limestone/15 rounded-[3px] ps-2.5 pe-6 py-1.5 text-[11px] tracking-[0.14em] text-slate hover:text-alabaster cursor-pointer appearance-none bg-no-repeat"
              style={{
                backgroundImage:
                  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10' viewBox='0 0 24 24' fill='none' stroke='%236E6A63' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
                backgroundPosition: 'right 0.5rem center',
                backgroundSize: '9px'
              }}
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code} className="bg-charcoal">
                  {c.label}
                </option>
              ))}
            </select>
          </label>

          <Link
            href="/contact"
            className="hidden lg:inline-flex btn-primary !px-5 !py-2.5 !text-[11px]"
          >
            {t('cta')}
          </Link>

          <button
            className="lg:hidden text-alabaster p-1"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Menu mobile */}
      <div
        className={`lg:hidden overflow-hidden transition-[max-height,opacity] duration-500 ${
          open ? 'max-h-[420px] opacity-100' : 'max-h-0 opacity-0'
        } bg-obsidian/95 backdrop-blur-md border-b border-limestone/10`}
      >
        <nav className="px-6 py-6 flex flex-col gap-5" aria-label="Mobile">
          {NAV.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              className="text-sm uppercase tracking-[0.18em] text-alabaster/85 hover:text-brass transition-colors"
            >
              {t(item.key)}
            </Link>
          ))}
          <div className="pt-2 flex items-center gap-3">
            {CURRENCIES.map((c) => (
              <button
                key={c.code}
                onClick={() => setCode(c.code)}
                className={`px-3 py-1.5 text-[11px] tracking-[0.14em] border rounded-[3px] ${
                  c.code === code ? 'border-brass text-brass' : 'border-limestone/20 text-slate'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </nav>
      </div>
    </header>
  );
}
