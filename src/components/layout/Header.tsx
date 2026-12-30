'use client';

import { useEffect, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Link, usePathname, useRouter } from '@/i18n/navigation';
import { CURRENCIES } from '@/lib/constants';
import type { CurrencyCode } from '@/lib/types';
import { useCurrency } from '@/components/providers/CurrencyProvider';
import { TivelaLogo } from '@/components/brand/TivelaLogo';
import { MarketSwitch } from '@/components/layout/MarketSwitch';
import { ChevronDown, Menu, Search, X } from 'lucide-react';

const PRIMARY = [
  { href: '/collection', fr: 'Acheter', en: 'Buy', ar: 'شراء' },
  { href: '/programmes', fr: 'Programmes', en: 'Programmes', ar: 'برامج' },
  { href: '/carte', fr: 'Carte', en: 'Map', ar: 'خريطة' },
  { href: '/marche', fr: 'Marché', en: 'Market', ar: 'السوق' },
  { href: '/match', fr: 'Match', en: 'Match', ar: 'ماتش' }
] as const;

const MORE = [
  { href: '/sell', fr: 'Vendre', en: 'Sell', ar: 'بيع' },
  { href: '/vendre-express', fr: 'Vente express', en: 'Express sale', ar: 'بيع سريع' },
  { href: '/simulateur', fr: 'Simulateur', en: 'Simulator', ar: 'محاكي' },
  { href: '/agences', fr: 'Agences', en: 'Agencies', ar: 'وكالات' },
  { href: '/tarifs', fr: 'Tarifs', en: 'Pricing', ar: 'أسعار' },
  { href: '/guides', fr: 'Guides', en: 'Guides', ar: 'أدلة' },
  { href: '/partenaires', fr: 'Partenaires', en: 'Partners', ar: 'شركاء' }
] as const;

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  const t = useTranslations('nav');
  const { code, setCode } = useCurrency();
  const [open, setOpen] = useState(false);
  const [more, setMore] = useState(false);
  const [prefs, setPrefs] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setOpen(false);
    setMore(false);
    setPrefs(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  function switchLocale(next: 'fr' | 'en' | 'ar') {
    if (next === locale) return;
    const search = typeof window !== 'undefined' ? window.location.search : '';
    router.replace(pathname + search, { locale: next });
  }

  function isActive(href: string) {
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-3 pt-3 md:px-6 md:pt-4">
      <div className={`pointer-events-auto mx-auto flex max-w-[1180px] items-center justify-between gap-3 rounded-full px-3 py-2 transition ${scrolled ? 'glass-strong' : 'glass'}`}>
        <Link href="/" aria-label="Tivela" className="inline-flex items-center text-ink">
          <TivelaLogo variant="lockup" size="sm" theme="light" />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label={t('menu')}>
          {PRIMARY.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`whitespace-nowrap rounded-full px-3 py-1.5 text-[13px] font-medium ${isActive(item.href) ? 'bg-white text-ink shadow-sm' : 'text-ink/75 hover:text-ink'}`}
            >
              {item[locale]}
            </Link>
          ))}
          <div className="relative">
            <button
              type="button"
              onClick={() => setMore((v) => !v)}
              className="inline-flex items-center gap-1 whitespace-nowrap rounded-full px-3 py-1.5 text-[13px] font-medium text-ink/75 hover:text-ink"
              aria-expanded={more}
            >
              {locale === 'ar' ? 'المزيد' : locale === 'en' ? 'More' : 'Plus'}
              <ChevronDown size={14} />
            </button>
            {more ? (
              <div className="absolute end-0 mt-2 w-48 rounded-[20px] bg-white p-2 shadow-lift">
                {MORE.map((item) => (
                  <Link key={item.href} href={item.href} className="block rounded-2xl px-3 py-2 text-sm hover:bg-canvas">
                    {item[locale]}
                  </Link>
                ))}
              </div>
            ) : null}
          </div>
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden lg:block">
            <MarketSwitch />
          </div>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event('tivela:command'))}
            className="hidden h-9 w-9 place-items-center rounded-full bg-white/80 md:grid"
            aria-label={locale === 'en' ? 'Search' : locale === 'ar' ? 'بحث' : 'Rechercher'}
          >
            <Search size={15} />
          </button>
          <div className="relative hidden md:block">
            <button
              type="button"
              onClick={() => setPrefs((v) => !v)}
              className="inline-flex items-center gap-1 rounded-full bg-white/80 px-3 py-2 text-[11px] font-semibold uppercase"
              aria-expanded={prefs}
              aria-label={locale === 'en' ? 'Language and currency' : locale === 'ar' ? 'اللغة والعملة' : 'Langue et devise'}
            >
              {locale} · {code}
              <ChevronDown size={14} />
            </button>
            {prefs ? (
              <div className="absolute end-0 mt-2 w-44 rounded-[20px] bg-white p-2 shadow-lift">
                <div className="flex gap-1 p-1">
                  {(['fr', 'en', 'ar'] as const).map((l) => (
                    <button
                      key={l}
                      type="button"
                      onClick={() => switchLocale(l)}
                      className={`flex-1 rounded-full px-2 py-1 text-[11px] font-semibold uppercase ${l === locale ? 'bg-ink text-white' : 'text-ink/70'}`}
                    >
                      {l}
                    </button>
                  ))}
                </div>
                <div className="mt-1 grid grid-cols-2 gap-1 p-1">
                  {CURRENCIES.map((c) => (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => setCode(c.code as CurrencyCode)}
                      className={`rounded-full px-2 py-1 text-[11px] font-semibold ${c.code === code ? 'bg-ink text-white' : 'bg-canvas text-ink'}`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
          <Link href="/login" className="hidden whitespace-nowrap rounded-full bg-ink px-3.5 py-2 text-[12px] font-semibold text-white md:inline-flex">
            {t('login')}
          </Link>
          <button
            type="button"
            className="grid h-10 w-10 place-items-center rounded-full bg-white/80 lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={t('menu')}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {open ? (
        <div className="pointer-events-auto mx-auto mt-2 max-w-[1180px] rounded-[28px] glass-strong p-4 lg:hidden">
          <div className="mb-3">
            <MarketSwitch />
          </div>
          <div className="mb-3 flex flex-wrap gap-2">
            {(['fr', 'en', 'ar'] as const).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => switchLocale(l)}
                className={`rounded-full px-3 py-1.5 text-[11px] font-semibold uppercase ${l === locale ? 'bg-ink text-white' : 'bg-white'}`}
              >
                {l}
              </button>
            ))}
            {CURRENCIES.map((c) => (
              <button
                key={c.code}
                type="button"
                onClick={() => setCode(c.code as CurrencyCode)}
                className={`rounded-full px-3 py-1.5 text-[11px] font-semibold ${c.code === code ? 'bg-ink text-white' : 'bg-white'}`}
              >
                {c.label}
              </button>
            ))}
          </div>
          <div className="flex flex-col gap-1">
            {[...PRIMARY, ...MORE].map((item) => (
              <Link key={item.href} href={item.href} className={`rounded-2xl px-3 py-2.5 text-sm font-medium ${isActive(item.href) ? 'bg-white' : ''}`}>
                {item[locale]}
              </Link>
            ))}
            <Link href="/login" className="rounded-2xl px-3 py-2.5 text-sm font-medium">{t('login')}</Link>
            <Link href="/signup" className="rounded-2xl bg-ink px-3 py-2.5 text-sm font-semibold text-white">{t('signup')}</Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
