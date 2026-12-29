'use client';

import { useEffect, useState } from 'react';
import { useLocale } from 'next-intl';
import { Link, usePathname, useRouter } from '@/i18n/navigation';
import { CURRENCIES } from '@/lib/constants';
import type { CurrencyCode } from '@/lib/types';
import { useCurrency } from '@/components/providers/CurrencyProvider';
import { TivelaWordmark } from '@/components/brand/TivelaLogo';
import { Menu, X } from 'lucide-react';

const CATS = [
  { href: '/collection?category=villa', fr: 'Villas', en: 'Villas', ar: 'فلل' },
  { href: '/collection?category=penthouse', fr: 'Appartements', en: 'Apartments', ar: 'شقق' },
  { href: '/collection?intent=off_plan', fr: 'Off-Plan', en: 'Off-plan', ar: 'على الخارطة' },
  { href: '/collection?category=terrain', fr: 'Terrains', en: 'Land', ar: 'أراضٍ' },
  { href: '/collection?q=commercial', fr: 'Commercial', en: 'Commercial', ar: 'تجاري' }
] as const;

const COPY = {
  fr: { sell: 'Vendre un bien', agencies: 'Pour Agences', login: 'Connexion', signup: "S'inscrire" },
  en: { sell: 'Sell a property', agencies: 'For agencies', login: 'Sign in', signup: 'Sign up' },
  ar: { sell: 'بيع عقار', agencies: 'للوكالات', login: 'دخول', signup: 'تسجيل' }
};

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  const { code, setCode } = useCurrency();
  const [open, setOpen] = useState(false);
  const t = COPY[locale];

  useEffect(() => setOpen(false), [pathname]);

  function switchLocale(next: 'fr' | 'en' | 'ar') {
    if (next === locale) return;
    const search = typeof window !== 'undefined' ? window.location.search : '';
    router.replace(pathname + search, { locale: next });
  }

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-white">
      <div className="mx-auto grid h-[72px] max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center gap-4 px-4 md:px-8">
        <nav className="hidden items-center gap-5 lg:flex" aria-label="Categories">
          {CATS.map((item) => (
            <Link key={item.href} href={item.href} className="text-[13px] text-ink/80 hover:text-ink">
              {item[locale]}
            </Link>
          ))}
        </nav>
        <button type="button" className="lg:hidden" onClick={() => setOpen((v) => !v)} aria-label="Menu">
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>

        <Link href="/" aria-label="TIVELA" className="justify-self-center text-ink">
          <TivelaWordmark />
        </Link>

        <div className="flex items-center justify-end gap-3">
          <Link href="/sell" className="hidden text-[13px] text-ink/80 hover:text-ink xl:inline">{t.sell}</Link>
          <Link href="/workspace" className="hidden text-[13px] text-ink/80 hover:text-ink xl:inline">{t.agencies}</Link>
          <div className="hidden items-center gap-1 md:flex">
            {(['fr', 'en', 'ar'] as const).map((l) => (
              <button key={l} type="button" onClick={() => switchLocale(l)} className={`px-1.5 text-[11px] font-semibold uppercase ${l === locale ? 'text-ink' : 'text-muted'}`}>
                {l}
              </button>
            ))}
          </div>
          <select value={code} onChange={(e) => setCode(e.target.value as CurrencyCode)} className="input !w-auto !py-1.5 text-xs font-semibold" aria-label="Currency">
            {CURRENCIES.map((c) => <option key={c.code} value={c.code}>{c.label}</option>)}
          </select>
          <Link href="/login" className="hidden text-[13px] font-medium sm:inline">{t.login}</Link>
          <Link href="/signup" className="btn-primary !px-4 !py-2 text-[13px]">{t.signup}</Link>
        </div>
      </div>
      {open ? (
        <div className="border-t border-line px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-3">
            {CATS.map((item) => <Link key={item.href} href={item.href} className="text-sm">{item[locale]}</Link>)}
            <Link href="/sell" className="text-sm">{t.sell}</Link>
            <Link href="/workspace" className="text-sm">{t.agencies}</Link>
            <Link href="/login" className="text-sm">{t.login}</Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
