'use client';

import { Heart, Home, Map, Search, User } from 'lucide-react';
import { useLocale } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';

export function MobileDock() {
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  const pathname = usePathname();
  const items = [
    { href: '/', icon: Home, label: locale === 'ar' ? 'الرئيسية' : locale === 'en' ? 'Home' : 'Accueil' },
    { href: '/collection', icon: Search, label: locale === 'ar' ? 'بحث' : locale === 'en' ? 'Search' : 'Recherche' },
    { href: '/carte', icon: Map, label: locale === 'ar' ? 'خريطة' : locale === 'en' ? 'Map' : 'Carte' },
    { href: '/collection?saved=1', icon: Heart, label: locale === 'ar' ? 'محفوظ' : locale === 'en' ? 'Saved' : 'Favoris' },
    { href: '/login', icon: User, label: locale === 'ar' ? 'حساب' : locale === 'en' ? 'Account' : 'Compte' }
  ];

  return (
    <nav className="fixed inset-x-3 bottom-3 z-40 md:hidden" aria-label={locale === 'ar' ? 'تنقل الجوال' : 'Mobile'}>
      <div className="glass-strong flex items-center justify-between rounded-full px-2 py-2">
        {items.map((item) => {
          const Icon = item.icon;
          const on = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href.split('?')[0]));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex min-h-11 min-w-11 flex-col items-center justify-center rounded-full px-2 text-[10px] font-semibold ${on ? 'bg-ink text-white' : 'text-ink/70'}`}
            >
              <Icon size={16} />
              <span className="mt-0.5">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
