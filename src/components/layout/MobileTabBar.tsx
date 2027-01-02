'use client';

import { Heart, Home, Search, Sparkles, UserRound } from 'lucide-react';
import { useLocale } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';

const COPY = {
  fr: { home: 'Accueil', search: 'Rechercher', neuf: 'Neuf', saved: 'Favoris', account: 'Compte', nav: 'Navigation principale' },
  en: { home: 'Home', search: 'Search', neuf: 'New', saved: 'Saved', account: 'Account', nav: 'Primary navigation' },
  ar: { home: 'الرئيسية', search: 'بحث', neuf: 'جديد', saved: 'المفضلة', account: 'الحساب', nav: 'التنقل الرئيسي' }
} as const;

const TABS = [
  { href: '/', key: 'home', icon: Home },
  { href: '/collection', key: 'search', icon: Search },
  { href: '/programmes', key: 'neuf', icon: Sparkles },
  { href: '/favoris', key: 'saved', icon: Heart },
  { href: '/login', key: 'account', icon: UserRound }
] as const;

export function MobileTabBar() {
  const pathname = usePathname();
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  const t = COPY[locale];

  function active(href: string) {
    if (href === '/') return pathname === '/';
    if (href === '/login') {
      return pathname.startsWith('/login') || pathname.startsWith('/signup') || pathname.startsWith('/workspace');
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-[55] border-t border-[#E7E3DC] bg-white/96 backdrop-blur md:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      aria-label={t.nav}
    >
      <ul className="mx-auto grid max-w-[1180px] grid-cols-5 gap-1 px-1.5">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const on = active(tab.href);
          return (
            <li key={tab.href}>
              <Link
                href={tab.href}
                prefetch={false}
                className={`group/tab relative flex min-h-11 w-full flex-col items-center justify-center gap-0.5 rounded-full px-1 py-1.5 text-[10px] font-semibold transition-colors ${
                  on ? 'bg-[#F1EEE8] text-[#111111]' : 'text-[#5C5852] active:bg-[#F1EEE8]/60'
                }`}
                aria-current={on ? 'page' : undefined}
              >
                <Icon size={20} strokeWidth={on ? 2.2 : 1.7} aria-hidden className="transition-transform duration-200 group-active/tab:scale-90" />
                <span>{t[tab.key]}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
