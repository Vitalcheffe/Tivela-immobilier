'use client';

import { useLocale, useTranslations } from 'next-intl';
import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import { ArrowUpRight, BedDouble, Maximize, KeyRound } from 'lucide-react';
import { Price } from '@/components/ui/Price';
import { CATEGORY_LABELS, STATUS_LABELS, cityLabel } from '@/lib/constants';
import type { Property } from '@/lib/types';
import type { Locale } from '@/i18n/routing';

export function PropertyCard({ property, large = false }: { property: Property; large?: boolean }) {
  const t = useTranslations('common');
  const locale = useLocale() as Locale;
  const title = locale === 'ar' ? property.title_ar : locale === 'en' ? property.title_en : property.title_fr;
  const tags = locale === 'ar' ? property.tags_ar : locale === 'en' ? property.tags_en : property.tags_fr;
  const cover = property.gallery.find((g) => g.src)?.src ?? '/media/library/facade-01.jpg';

  return (
    <Link
      href={`/collection/${property.slug}`}
      className={`group relative block overflow-hidden rounded-[3px] border border-limestone/12 bg-charcoal transition-all duration-700 hover:border-brass/35 hover:shadow-lift ${
        large ? 'md:col-span-2' : ''
      }`}
    >
      <div className={`relative overflow-hidden ${large ? 'aspect-[21/10] md:aspect-[21/9]' : 'aspect-[4/3]'}`}>
        <Image
          src={cover}
          alt={locale === 'ar' ? property.gallery[0]?.alt_ar : locale === 'en' ? property.gallery[0]?.alt_en : property.gallery[0]?.alt_fr}
          fill
          sizes={large ? '(max-width: 768px) 100vw, 66vw' : '(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw'}
          className="object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.055]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian/85 via-transparent to-obsidian/20" />

        <div className="absolute top-4 start-4 flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-[2px] bg-obsidian/70 backdrop-blur-sm border border-limestone/20 text-[10px] uppercase tracking-[0.18em] text-alabaster/90">
            {CATEGORY_LABELS[property.category][locale]}
          </span>
          {property.is_demo ? (
            <span className="px-2.5 py-1 rounded-[2px] bg-brass/15 border border-brass/30 text-[9.5px] uppercase tracking-[0.16em] text-brass-soft">
              Démo
            </span>
          ) : null}
        </div>

        <div className="absolute bottom-4 end-4 flex items-center justify-center w-10 h-10 rounded-full bg-brass text-obsidian opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500">
          <ArrowUpRight size={17} className="rtl:-scale-x-100" />
        </div>
      </div>

      <div className="p-5 md:p-6">
        <div className="flex items-baseline justify-between gap-3">
          <p className="text-[10.5px] uppercase tracking-[0.2em] text-slate">
            {cityLabel(property.city, locale)} · {STATUS_LABELS[property.status][locale]}
          </p>
        </div>
        <h3 className={`font-display font-medium text-alabaster mt-2 leading-snug ${large ? 'text-2xl md:text-3xl' : 'text-xl md:text-[22px]'}`}>
          {title}
        </h3>

        <div className="mt-4 flex items-center gap-5 text-[12.5px] text-alabaster/70">
          {property.bedrooms_min ? (
            <span className="flex items-center gap-1.5">
              <BedDouble size={14} className="text-brass" />
              <span className="tabular-nums">
                {property.bedrooms_min === property.bedrooms_max ? property.bedrooms_min : `${property.bedrooms_min}–${property.bedrooms_max}`}
              </span>
            </span>
          ) : null}
          <span className="flex items-center gap-1.5">
            <Maximize size={13} className="text-brass" />
            <span className="tabular-nums">
              {property.surface_min === property.surface_max
                ? `${property.surface_min}`
                : `${property.surface_min}–${property.surface_max}`}
              {' '}m²
            </span>
          </span>
          <span className="flex items-center gap-1.5">
            <KeyRound size={14} className="text-brass" />
            {property.delivery}
          </span>
        </div>

        <div className="mt-5 pt-4 border-t border-limestone/10 flex items-end justify-between gap-3">
          <div>
            <p className="text-[10px] uppercase tracking-[0.18em] text-slate mb-1">{t('from')}</p>
            <Price amount={property.base_price} from={property.currency} className="text-lg font-semibold text-alabaster" />
          </div>
          <div className="text-end">
            <p className="text-[10px] uppercase tracking-[0.18em] text-slate mb-1">{t('yield')}</p>
            <p className="text-[15px] font-semibold text-brass tabular-nums">{property.estimated_yield.toFixed(1)}%</p>
          </div>
        </div>

        <div className="mt-3.5 flex flex-wrap gap-1.5">
          {tags.slice(0, 3).map((tag) => (
            <span key={tag} className="px-2 py-0.5 rounded-[2px] bg-obsidian/60 border border-limestone/12 text-[10px] text-alabaster/60">
              {tag}
            </span>
          ))}
        </div>
      </div>
    </Link>
  );
}
