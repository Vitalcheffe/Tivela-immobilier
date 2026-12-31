'use client';

import { useMemo, useState } from 'react';
import { useLocale } from 'next-intl';
import Image from 'next/image';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { Price } from '@/components/ui/Price';
import { coverOf } from '@/lib/property';
import { IVORY_BLUR } from '@/lib/blur';
import type { Property } from '@/lib/types';

const CITY: Record<string, Record<'fr' | 'en' | 'ar', string>> = {
  casablanca: { fr: 'Casablanca', en: 'Casablanca', ar: 'الدار البيضاء' },
  marrakech: { fr: 'Marrakech', en: 'Marrakesh', ar: 'مراكش' },
  tanger: { fr: 'Tanger', en: 'Tangier', ar: 'طنجة' },
  dubai: { fr: 'Dubaï', en: 'Dubai', ar: 'دبي' }
};

function badgeOf(property: Property, locale: 'fr' | 'en' | 'ar') {
  if (property.status === 'exception') return { label: locale === 'ar' ? 'خارج السوق' : 'Off-Market', className: 'pill-lilac' };
  if (property.status === 'off_plan' || property.category === 'off_plan') {
    return { label: property.delivery ? `Off-Plan ${property.delivery}` : 'Off-Plan', className: 'pill-peach' };
  }
  if (property.status === 'under_construction') return { label: locale === 'ar' ? 'قيد البناء' : locale === 'en' ? 'Under construction' : 'En cours', className: 'pill-peach' };
  return { label: locale === 'ar' ? 'متاح' : locale === 'en' ? 'Available' : 'Disponible', className: 'pill-mint' };
}

function Card({
  property,
  locale,
  featured
}: {
  property: Property;
  locale: 'fr' | 'en' | 'ar';
  featured?: boolean;
}) {
  const title = locale === 'ar' ? property.title_ar : locale === 'en' ? property.title_en : property.title_fr;
  const badge = badgeOf(property, locale);
  const city = CITY[property.city]?.[locale] ?? property.city;
  return (
    <article className={`overflow-hidden rounded-[28px] bg-white shadow-lift ${featured ? 'w-full max-w-[340px] md:w-[340px]' : 'w-[280px]'}`}>
      <div className="relative h-52 overflow-hidden">
        <Image src={coverOf(property)} alt={title} fill sizes="(max-width: 768px) 90vw, 340px" placeholder="blur" blurDataURL={IVORY_BLUR} className="object-cover" />
        <span className={`absolute start-3 top-3 ${badge.className}`}>{badge.label}</span>
      </div>
      <div className="p-5">
        <h3 className="line-clamp-2 min-h-[3rem] text-lg font-semibold leading-6">{title}</h3>
        <p className="mt-1 text-sm text-muted">{city} · {property.surface_max} m²</p>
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

export function FeaturedCarousel({ properties }: { properties: Property[] }) {
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  const items = properties.slice(0, 8);
  const [index, setIndex] = useState(0);
  const visible = useMemo(() => {
    if (items.length === 0) return [];
    return [-1, 0, 1].map((offset) => {
      const i = (index + offset + items.length) % items.length;
      return { property: items[i], offset };
    });
  }, [index, items]);

  if (items.length === 0) {
    return (
      <section className="mx-auto max-w-[1180px] px-4 py-12 md:px-8">
        <div className="rounded-[28px] border border-[#E7E3DC] bg-white px-6 py-12 text-center shadow-card">
          <h2 className="font-display text-3xl font-semibold tracking-tight">
            {locale === 'en' ? 'No published home yet' : locale === 'ar' ? 'لا عقار منشور بعد' : 'Aucun bien publié pour l’instant'}
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-muted">
            {locale === 'en'
              ? 'The catalogue stays empty until a real mandate is published. Market guides and off-plan pages remain open.'
              : locale === 'ar'
                ? 'يبقى الكتالوج فارغاً حتى يُنشر تفويض حقيقي. أدلة السوق وصفحات المشاريع تبقى متاحة.'
                : 'Le catalogue reste vide tant qu’un mandat réel n’est pas publié. Les guides marché et les programmes restent ouverts.'}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/sell" className="btn-primary">{locale === 'en' ? 'List a property' : locale === 'ar' ? 'انشر عقاراً' : 'Publier un bien'}</Link>
            <Link href="/collection" className="btn-secondary">{locale === 'en' ? 'Create an alert' : locale === 'ar' ? 'إنشاء تنبيه' : 'Créer une alerte'}</Link>
          </div>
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
        <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-muted">
          {locale === 'ar'
            ? 'العقارات المنشورة فقط. الأسعار والعوائد إرشادية.'
            : locale === 'en'
              ? 'Published homes only. Prices and yields remain indicative.'
              : 'Uniquement les biens publiés. Prix et rendements indicatifs.'}
        </p>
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
              transform: offset === 0
                ? 'translateY(0) scale(1)'
                : `rotateY(${offset * -28}deg) translateY(36px) scale(0.9)`,
              zIndex: offset === 0 ? 2 : 1
            }}
          >
            <Card property={property} locale={locale} featured={offset === 0} />
          </div>
        ))}
      </div>

      <div className="mt-8 flex justify-center gap-3">
        <button type="button" onClick={() => setIndex((i) => (i - 1 + items.length) % items.length)} className="grid h-11 w-11 place-items-center rounded-full border border-line bg-white" aria-label="Previous">
          <ChevronLeft size={18} className="rtl:rotate-180" />
        </button>
        <button type="button" onClick={() => setIndex((i) => (i + 1) % items.length)} className="grid h-11 w-11 place-items-center rounded-full border border-line bg-white" aria-label="Next">
          <ChevronRight size={18} className="rtl:rotate-180" />
        </button>
      </div>
    </section>
  );
}
