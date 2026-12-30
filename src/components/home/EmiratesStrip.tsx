'use client';

import { useLocale } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { UAE_EMIRATES } from '@/data/observed-asking';

export function EmiratesStrip() {
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  return (
    <section className="mx-auto max-w-[1180px] px-4 py-6 md:px-8">
      <p className="text-sm font-semibold">{locale === 'ar' ? 'الإمارات السبع' : locale === 'en' ? 'All seven emirates' : 'Les sept émirats'}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {UAE_EMIRATES.map((emirate) => (
          <Link
            key={emirate.slug}
            href={emirate.hasZones ? `/marche/${emirate.slug === 'dubai' ? 'dubai' : emirate.slug}` : `/contact?coverage=${emirate.slug}`}
            className="rounded-full bg-white px-3 py-2 text-xs font-semibold shadow-card"
          >
            {emirate[locale]}
            {!emirate.hasZones ? <span className="ms-1 text-muted">· {locale === 'en' ? 'coverage request' : locale === 'ar' ? 'طلب تغطية' : 'demande de couverture'}</span> : null}
          </Link>
        ))}
      </div>
    </section>
  );
}
