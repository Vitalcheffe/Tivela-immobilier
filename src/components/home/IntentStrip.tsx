'use client';

import { useLocale } from 'next-intl';
import { Link } from '@/i18n/navigation';

const ITEMS = {
  fr: [
    { href: '/collection?intent=buy', title: 'Habiter' },
    { href: '/collection?intent=invest', title: 'Investir' },
    { href: '/guides', title: 'Acheter depuis l’étranger' },
    { href: '/sell', title: 'Vendre' },
    { href: '/match', title: 'Tivela Match' }
  ],
  en: [
    { href: '/collection?intent=buy', title: 'Live' },
    { href: '/collection?intent=invest', title: 'Invest' },
    { href: '/guides', title: 'Buy from abroad' },
    { href: '/sell', title: 'Sell' },
    { href: '/match', title: 'Tivela Match' }
  ],
  ar: [
    { href: '/collection?intent=buy', title: 'للسكن' },
    { href: '/collection?intent=invest', title: 'للاستثمار' },
    { href: '/guides', title: 'الشراء من الخارج' },
    { href: '/sell', title: 'للبيع' },
    { href: '/match', title: 'تيفيلا ماتش' }
  ]
};

export function IntentStrip() {
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  return (
    <section className="mx-auto max-w-[1180px] px-4 py-6 md:px-8">
      <div className="grid gap-3 md:grid-cols-5">
        {ITEMS[locale].map((item) => (
          <Link key={item.href} href={item.href} className="rounded-[24px] bg-white/80 p-4 shadow-card transition hover:-translate-y-0.5 hover:shadow-lift">
            <p className="text-sm font-semibold">{item.title}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
