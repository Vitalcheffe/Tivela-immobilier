'use client';

import { useEffect, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Link, usePathname, useRouter } from '@/i18n/navigation';
import { CURRENCIES } from '@/lib/constants';
import { PRODUCT_NAV } from '@/lib/nav';
import { pathForLocale } from '@/lib/locale-switch';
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
  const { code, setCode, live, updatedAt } = useCurrency();
  const rateDate = updatedAt ? updatedAt.slice(0, 10) : null;
  const rateNote =
    locale === 'en'
      ? live
        ? rateDate
          ? `Rate of ${rateDate}`
          : 'Live rate'
        : 'Indicative rate'
      : locale === 'ar'
        ? live
          ? rateDate
            ? `سعر ${rateDate}`
            : 'سعر مباشر'
          : 'سعر استرشادي'
        : live
          ? rateDate
            ? `Taux du ${rateDate}`
            : 'Taux live'
          : 'Taux indicatif';
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (open) {
        setHidden(false);
        last = y;
        return;
      }
      if (y < 24) setHidden(false);
      else if (y > last + 8) setHidden(true);
      else if (y < last - 8) setHidden(false);
      last = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [open]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    document.body.classList.toggle('menu-open', open);
    return () => {
      document.body.style.overflow = '';
      document.body.classList.remove('menu-open');
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  function switchLocale(next: 'fr' | 'en' | 'ar') {
    if (next === locale) return;
    const search = typeof window !== 'undefined' ? window.location.search : '';
    router.replace(pathForLocale(pathname, next) + search, { locale: next });
  }

  function isActive(href: string) {
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  const localeButtons = (
    <div className="flex items-center gap-0.5" role="group" aria-label={locale === 'en' ? 'Language' : locale === 'ar' ? 'اللغة' : 'Langue'}>
      {(['fr', 'en', 'ar'] as const).map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => switchLocale(l)}
          className={`grid min-h-11 min-w-11 place-items-center rounded-full text-[11px] font-semibold uppercase ${
            l === locale ? 'bg-ink text-white' : 'text-ink/70'
          }`}
          aria-pressed={l === locale}
        >
          {l}
        </button>
      ))}
    </div>
  );

  return (
    <>
      <header
        className={`pointer-events-none fixed inset-x-0 top-0 z-50 bg-[#FAF9F6] px-2 pb-2 transition-transform duration-300 md:px-6 ${
          hidden ? '-translate-y-[120%]' : 'translate-y-0'
        }`}
        style={{ paddingTop: 'max(0.5rem, env(safe-area-inset-top))' }}
      >
        <div className="pointer-events-auto mx-auto flex max-w-[1180px] items-center justify-between gap-1.5 md:gap-3">
          <div className="hidden rounded-full glass !bg-white px-1.5 py-1 md:flex">{localeButtons}</div>

          <nav className="glass !bg-white flex min-h-11 flex-1 items-center justify-between gap-1 rounded-full px-1.5 py-1 md:mx-auto md:flex-none md:justify-center md:px-3" aria-label={t('menu')}>
            <button
              type="button"
              className="grid min-h-11 min-w-11 place-items-center rounded-full lg:hidden"
              onClick={() => setOpen((v) => !v)}
              aria-label={t('menu')}
              aria-expanded={open}
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
            <div className="hidden items-center lg:flex">
              {NAV_LEFT.map((item) => (
                <Link
                  key={item.key}
                  href={item.href}
                  prefetch={false}
                  className={`inline-flex min-h-11 items-center rounded-full px-2 text-[12px] font-medium xl:px-2.5 xl:text-[13px] ${isActive(item.href) ? 'bg-white text-ink shadow-sm' : 'text-ink/70 hover:text-ink'}`}
                >
                  {t(item.key)}
                </Link>
              ))}
            </div>
            <Link href="/" prefetch={false} aria-label="Tivela" className="mx-1 grid min-h-11 min-w-11 place-items-center text-ink">
              <TivelaLogo variant="mark" size="sm" theme="light" />
            </Link>
            <div className="md:hidden">{localeButtons}</div>
            <div className="hidden items-center lg:flex">
              {NAV_RIGHT.map((item) => (
                <Link
                  key={item.key}
                  href={item.href}
                  prefetch={false}
                  className={`inline-flex min-h-11 items-center rounded-full px-2 text-[12px] font-medium xl:px-2.5 xl:text-[13px] ${isActive(item.href) ? 'bg-white text-ink shadow-sm' : 'text-ink/70 hover:text-ink'}`}
                >
                  {t(item.key)}
                </Link>
              ))}
            </div>
          </nav>

          <div className="hidden shrink-0 items-center gap-1.5 md:flex md:gap-2">
            <select
              value={code}
              onChange={(e) => setCode(e.target.value as CurrencyCode)}
              className="input !min-h-11 !w-auto !rounded-full !py-1.5 !ps-3 text-base font-semibold glass !bg-white md:text-sm"
              aria-label={t('currency')}
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>{c.label}</option>
              ))}
            </select>
            <span className="hidden rounded-full border border-[#E7E3DC] bg-white px-2.5 py-1 text-[10px] leading-4 text-ink xl:inline">{rateNote}</span>
            <Link href="/login" prefetch={false} className="inline-flex min-h-11 items-center whitespace-nowrap rounded-full bg-ink px-3.5 text-[12px] font-semibold text-white">
              {t('login')}
            </Link>
          </div>
        </div>
      </header>

      {open ? (
          <div
            className="fixed inset-0 z-[60] bg-[#FAF9F6] lg:hidden"
            style={{ paddingTop: 'env(safe-area-inset-top)', paddingBottom: 'env(safe-area-inset-bottom)' }}
          >
            <div className="flex items-center justify-between px-4 py-3">
              <TivelaLogo variant="lockup" size="sm" theme="light" />
              <button type="button" className="grid min-h-11 min-w-11 place-items-center rounded-full border border-[#E7E3DC]" onClick={() => setOpen(false)} aria-label={t('menu')}>
                <X size={20} />
              </button>
            </div>
            <div className="flex h-[calc(100%-4.5rem)] flex-col overflow-y-auto px-4 pb-8">
              <div className="mb-4">{localeButtons}</div>
              <nav className="flex flex-col gap-1" aria-label={t('menu')}>
                {PRODUCT_NAV.map((item) => (
                  <Link
                    key={item.key}
                    href={item.href}
                    prefetch={false}
                    className={`flex min-h-11 items-center rounded-2xl px-4 text-base font-medium ${isActive(item.href) ? 'bg-white' : ''}`}
                  >
                    {t(item.key)}
                  </Link>
                ))}
                <Link href="/favoris" prefetch={false} className="flex min-h-11 items-center rounded-2xl px-4 text-base font-medium">
                  {t('saved')}
                </Link>
                <Link href="/login" prefetch={false} className="flex min-h-11 items-center rounded-2xl px-4 text-base font-medium">
                  {t('login')}
                </Link>
              </nav>
              <label className="mt-6 block text-sm font-semibold">
                {t('currency')}
                <select
                  value={code}
                  onChange={(e) => setCode(e.target.value as CurrencyCode)}
                  className="input mt-2"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code}>{c.label}</option>
                  ))}
                </select>
              </label>
              <p className="mt-3 text-xs text-muted">{rateNote}</p>
            </div>
          </div>
        ) : null}
    </>
  );
}
