'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import { Bath, BedDouble, ChevronLeft, ChevronRight, Heart, Maximize } from 'lucide-react';
import { Price } from '@/components/ui/Price';
import { CATEGORY_LABELS, cityLabel } from '@/lib/constants';
import { bathroomsOf, gallerySrcs, listingIntentOf, pricePerSqm } from '@/lib/property';
import { useFavorites } from '@/components/providers/FavoritesProvider';
import { useCurrency } from '@/components/providers/CurrencyProvider';
import type { Property } from '@/lib/types';
import type { Locale } from '@/i18n/routing';

export function PropertyCard({
  property,
  active = false,
  onHover
}: {
  property: Property;
  active?: boolean;
  onHover?: (slug: string | null) => void;
}) {
  const t = useTranslations('common');
  const locale = useLocale() as Locale;
  const { isFavorite, toggleFavorite, isCompared, toggleCompare } = useFavorites();
  const { fmt } = useCurrency();
  const images = gallerySrcs(property);
  const [idx, setIdx] = useState(0);
  const title = locale === 'ar' ? property.title_ar : locale === 'en' ? property.title_en : property.title_fr;
  const baths = bathroomsOf(property);
  const intent = listingIntentOf(property);
  const saved = isFavorite(property.slug);

  return (
    <article
      className={`card overflow-hidden ${active ? 'ring-2 ring-brand' : ''}`}
      onMouseEnter={() => onHover?.(property.slug)}
      onMouseLeave={() => onHover?.(null)}
    >
      <div className="relative aspect-[4/3] bg-surface">
        <Link href={`/collection/${property.slug}`} className="absolute inset-0">
          <Image src={images[idx]} alt={title} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover" />
        </Link>
        {images.length > 1 ? (
          <>
            <button
              type="button"
              aria-label="Previous photo"
              className="absolute start-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 grid place-items-center shadow"
              onClick={() => setIdx((i) => (i - 1 + images.length) % images.length)}
            >
              <ChevronLeft size={16} className="rtl:rotate-180" />
            </button>
            <button
              type="button"
              aria-label="Next photo"
              className="absolute end-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/90 grid place-items-center shadow"
              onClick={() => setIdx((i) => (i + 1) % images.length)}
            >
              <ChevronRight size={16} className="rtl:rotate-180" />
            </button>
          </>
        ) : null}
        <div className="absolute top-3 start-3 flex gap-1.5">
          <span className="px-2 py-1 rounded-md bg-white/95 text-[11px] font-semibold">
            {intent === 'rent' ? t('rent') : CATEGORY_LABELS[property.category][locale]}
          </span>
          {property.is_demo ? <span className="px-2 py-1 rounded-md bg-amber-50 text-amber-900 text-[11px] font-semibold">{t('demo')}</span> : null}
        </div>
        <button
          type="button"
          aria-label={saved ? t('unsave') : t('save')}
          onClick={() => toggleFavorite(property.slug)}
          className="absolute top-3 end-3 w-9 h-9 rounded-full bg-white/95 grid place-items-center shadow"
        >
          <Heart size={16} className={saved ? 'fill-brand text-brand' : 'text-ink'} />
        </button>
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <Price amount={property.base_price} from={property.currency} className="text-lg font-bold" />
            {intent === 'rent' ? <span className="text-xs text-muted ms-1">/{t('month')}</span> : null}
            <p className="text-xs text-muted mt-0.5">
              {fmt(pricePerSqm(property), property.currency)} / m²
            </p>
          </div>
          <span className="px-2 py-1 rounded-md bg-yield-soft text-yield text-xs font-semibold tabular-nums">
            {property.estimated_yield.toFixed(1)}%
          </span>
        </div>
        <Link href={`/collection/${property.slug}`} className="mt-2 block font-semibold leading-snug hover:text-brand">
          {title}
        </Link>
        <p className="text-xs text-muted mt-1">{cityLabel(property.city, locale)}</p>
        <div className="mt-3 flex items-center gap-3 text-xs text-ink/80">
          {property.bedrooms_min ? (
            <span className="inline-flex items-center gap-1">
              <BedDouble size={14} />
              {property.bedrooms_min === property.bedrooms_max ? property.bedrooms_min : `${property.bedrooms_min}–${property.bedrooms_max}`}
            </span>
          ) : null}
          {baths.min ? (
            <span className="inline-flex items-center gap-1">
              <Bath size={14} />
              {baths.min === baths.max ? baths.min : `${baths.min}–${baths.max}`}
            </span>
          ) : null}
          <span className="inline-flex items-center gap-1">
            <Maximize size={13} />
            {property.surface_min === property.surface_max ? property.surface_min : `${property.surface_min}–${property.surface_max}`} m²
          </span>
        </div>
        <button
          type="button"
          onClick={() => toggleCompare(property.slug)}
          className={`mt-3 text-xs font-semibold ${isCompared(property.slug) ? 'text-brand' : 'text-muted hover:text-ink'}`}
        >
          {isCompared(property.slug) ? t('comparing') : t('compare')}
        </button>
      </div>
    </article>
  );
}
