'use client';

import { useMemo, useState } from 'react';
import { useLocale } from 'next-intl';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { Price } from '@/components/ui/Price';
import { coverOf } from '@/lib/property';
import type { Property } from '@/lib/types';
import type { ZoneMedian } from '@/lib/data';
import { zoneNameOf, zonePathOf } from '@/lib/data';
import { useMarket } from '@/components/providers/MarketProvider';
import { formatNumber } from '@/lib/currency';

function badgeOf(property: Property, locale: 'fr' | 'en' | 'ar') {
  if (property.status === 'exception') return { label: locale === 'ar' ? 'خارج السوق' : 'Off-Market', className: 'pill-lilac' };
  if (property.status === 'off_plan' || property.category === 'off_plan') {
    return { label: property.delivery ? `Off-Plan ${property.delivery}` : 'Off-Plan', className: 'pill-peach' };
  }
  if (property.status === 'under_construction') return { label: locale === 'ar' ? 'قيد البناء' : locale === 'en' ? 'Under construction' : 'En cours', className: 'pill-peach' };
  return { label: locale === 'ar' ? 'متاح' : locale === 'en' ? 'Available' : 'Disponible', className: 'pill-mint' };
}

function Card({ property, locale, featured }: { property: Property; locale: 'fr' | 'en' | 'ar'; featured?: boolean }) {
  const title = locale === 'ar' ? property.title_ar : locale === 'en' ? property.title_en : property.title_fr;
  const badge = badgeOf(property, locale);
  return (
    <article className={`overflow-hidden rounded-[28px] bg-white shadow-lift ${featured ? 'w-full max-w-[340px] md:w-[340px]' : 'w-[280px]'}`}>
      <div className="relative h-52 overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={coverOf(property)} alt={title} className="h-full w-full object-cover" />
        <span className={`absolute start-3 top-3 ${badge.className}`}>{badge.label}</span>
      </div>
      <div className="p-5">
        <h3 className="line-clamp-2 min-h-[3rem] text-lg font-semibold leading-6">{title}</h3>
        <p className="mt-1 text-sm text-muted">{property.city} · {property.surface_max} m²</p>
        <div className="mt-4 flex items-center justify-between gap-3">
          <Price amount={property.base_price} from={property.currency} compact={false} className="text-base font-semibold" />
          <Link href={`/collection/${property.slug}`} className="shrink-0 rounded-full bg-ink px-3 py-2 text-xs font-semibold text-white">
            {locale === 'ar' ? 'استكشف ↗' : locale === 'en' ? 'Explore ↗' : 'Explorer ↗'}
          </Link>
        </div>
      </div>
    </article>
  );
}

export function FeaturedCarousel({ properties, zones }: { properties: Property[]; zones: ZoneMedian[] }) {
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  const { market } = useMarket();
  const items = properties.slice(0, 8);
  const [index, setIndex] = useState(0);
  const visible = useMemo(() => {
    if (items.length === 0) return [];
    return [-1, 0, 1].map((offset) => {
      const i = (index + offset + items.length) % items.length;
      return { property: items[i], offset };
    });
  }, [index, items]);

  const zonePicks = zones.filter((z) => z.country === market).slice(0, 3);

  if (items.length === 0) {
    return (
      <section className="overflow-hidden py-10 md:py-16">
        <div className="mx-auto max-w-[1180px] px-4 text-center md:px-8">
          <h2 className="font-display text-4xl font-semibold tracking-tight md:text-5xl">
            {locale === 'ar' ? <>المناطق قبل <em className="font-editorial">الإعلانات</em></> : locale === 'en' ? <>Zones before <em className="font-editorial">listings</em></> : <>Les zones avant <em className="font-editorial">les annonces</em></>}
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-muted">
            {locale === 'ar'
              ? 'الكتالوج العام فارغ حالياً. ابدأ من متوسطات المناطق، أو قدّر عقاراً، أو انشر أصلاً، أو فعّل تنبيهاً.'
              : locale === 'en'
                ? 'The public catalog is empty for now. Start from zone medians, estimate a home, list an asset, or set an alert.'
                : 'Le catalogue public est vide pour l’instant. Partez des médianes de zone, estimez un bien, publiez un actif ou créez une alerte.'}
          </p>
        </div>
        <div className="mx-auto mt-10 grid max-w-[1180px] gap-4 px-4 md:grid-cols-3 md:px-8">
          {zonePicks.map((zone) => (
            <Link key={zone.slug} href={zonePathOf(zone)} className="rounded-[28px] bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-lift">
              <p className="text-xs text-muted">{zone.cityLabel[locale]}</p>
              <h3 className="mt-1 text-lg font-semibold">{zoneNameOf(zone, locale)}</h3>
              <p className="mt-3 text-2xl font-semibold tabular-nums" dir="ltr">
                {formatNumber(zone.medianPricePerSqm, locale)} <span className="text-sm font-medium text-muted">{zone.currency}/m²</span>
              </p>
              <p className="mt-2 text-xs text-muted">{locale === 'ar' ? 'عائد إجمالي إرشادي' : locale === 'en' ? 'Indicative gross yield' : 'Rendement brut indicatif'} · {zone.grossYieldPct.toFixed(1)}%</p>
            </Link>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/collection" className="btn-primary">{locale === 'ar' ? 'افتح الكتالوج' : locale === 'en' ? 'Open the catalog' : 'Ouvrir le catalogue'}</Link>
          <Link href="/simulateur" className="btn-secondary">{locale === 'ar' ? 'قدّر عقاراً' : locale === 'en' ? 'Estimate a home' : 'Estimer un bien'}</Link>
          <Link href="/sell" className="btn-secondary">{locale === 'ar' ? 'انشر عقاراً' : locale === 'en' ? 'List a property' : 'Publier un bien'}</Link>
        </div>
      </section>
    );
  }

  const center = items[index];

  return (
    <section className="overflow-hidden py-10 md:py-16">
      <div className="mx-auto max-w-[1180px] px-4 text-center md:px-8">
        <h2 className="font-display text-4xl font-semibold tracking-tight md:text-5xl">
          {locale === 'ar' ? <>عقارات <em className="font-editorial">استثنائية</em></> : locale === 'en' ? <>Featured <em className="font-editorial">investment properties</em></> : <>Propriétés <em className="font-editorial">d&apos;exception</em></>}
        </h2>
      </div>

      <div className="mx-auto mt-10 flex justify-center px-4 md:hidden">
        <Card property={center} locale={locale} featured />
      </div>

      <div className="mx-auto mt-12 hidden max-w-[1180px] items-end justify-center gap-5 px-4 md:flex [perspective:1400px]">
        {visible.map(({ property, offset }) => (
          <div
            key={`${property.id}-${offset}`}
            className="transition-transform duration-500"
            style={{
              transform: offset === 0 ? 'translateY(0) scale(1)' : `rotateY(${offset * -28}deg) translateY(36px) scale(0.9)`,
              zIndex: offset === 0 ? 2 : 1
            }}
          >
            <Card property={property} locale={locale} featured={offset === 0} />
          </div>
        ))}
      </div>

      <div className="mt-8 flex justify-center gap-3">
        <button type="button" onClick={() => setIndex((i) => (i - 1 + items.length) % items.length)} className="grid h-11 w-11 place-items-center rounded-full border border-white bg-white" aria-label="Previous">
          <ChevronLeft size={18} className="rtl:rotate-180" />
        </button>
        <button type="button" onClick={() => setIndex((i) => (i + 1) % items.length)} className="grid h-11 w-11 place-items-center rounded-full border border-white bg-white" aria-label="Next">
          <ChevronRight size={18} className="rtl:rotate-180" />
        </button>
      </div>
    </section>
  );
}
