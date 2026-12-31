'use client';

import { useLocale } from 'next-intl';
import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import { Heart } from 'lucide-react';
import { Price } from '@/components/ui/Price';
import { bathroomsOf, coverOf, listingIntentOf } from '@/lib/property';
import { useFavorites } from '@/components/providers/FavoritesProvider';
import { useCurrency } from '@/components/providers/CurrencyProvider';
import type { Property } from '@/lib/types';
import {
  cityLabelOf,
  formatGapPill,
  hoodLabelOf,
  isVerifiedListing,
  netYieldOf,
  qualifiesGoldenVisa,
  titleOf,
  valuationOf
} from './catalog';
import { COLLECTION_COPY, type CollectionLocale } from './copy';

export function PropertyCard({
  property,
  active = false,
  layout = 'grid',
  onHover,
  onQuickView,
  compared = false,
  onCompare
}: {
  property: Property;
  active?: boolean;
  layout?: 'grid' | 'list';
  onHover?: (slug: string | null) => void;
  onQuickView?: (property: Property) => void;
  compared?: boolean;
  onCompare?: (property: Property) => void;
}) {
  const locale = useLocale() as CollectionLocale;
  const copy = COLLECTION_COPY[locale];
  const { isFavorite, toggleFavorite } = useFavorites();
  const { rates } = useCurrency();
  const title = titleOf(property, locale);
  const baths = bathroomsOf(property);
  const beds = property.bedrooms_max ?? property.bedrooms_min;
  const saved = isFavorite(property.slug);
  const rent = listingIntentOf(property) === 'rent';
  const city = cityLabelOf(property.city, locale);
  const hood = hoodLabelOf(property, locale);
  const valuation = valuationOf(property, locale, rates);
  const pill = formatGapPill(valuation, copy, rent, property.category === 'terrain');
  const verified = isVerifiedListing(property.slug);
  const golden = qualifiesGoldenVisa(property, rates);
  const below = valuation.comparable && (valuation.gapPct ?? 0) <= -3;

  const media = (
    <div className={`relative overflow-hidden ${layout === 'list' ? 'aspect-[4/3] md:aspect-auto md:h-full md:min-h-[168px] md:w-[240px]' : 'aspect-[4/3]'}`}>
      <Link href={`/collection/${property.slug}`} className="absolute inset-0">
        <Image
          src={coverOf(property)}
          alt={title}
          fill
          sizes={layout === 'list' ? '240px' : '(max-width: 768px) 100vw, 33vw'}
          className="object-cover transition duration-700 group-hover:scale-[1.03]"
        />
      </Link>
      <span className="absolute start-3 top-3 rounded-full border border-white/70 bg-white/92 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#111111]">
        {property.status === 'exception'
          ? locale === 'ar'
            ? 'خارج السوق'
            : 'Off-market'
          : property.status === 'off_plan' || property.category === 'off_plan'
            ? `${locale === 'ar' ? 'على الخارطة' : locale === 'en' ? 'Off-plan' : 'Sur plan'}${property.delivery ? ` ${property.delivery}` : ''}`
            : rent
              ? copy.rentNote
              : locale === 'en'
                ? 'Available'
                : locale === 'ar'
                  ? 'متاح'
                  : 'Disponible'}
      </span>
      <button
        type="button"
        aria-label={saved ? 'Saved' : 'Save'}
        onClick={() => toggleFavorite(property.slug)}
        className="absolute end-3 top-3 grid min-h-11 min-w-11 place-items-center rounded-full border border-[#E7E3DC] bg-white"
      >
        <Heart size={16} className={saved ? 'fill-[#111111] text-[#111111]' : 'text-[#111111]'} />
      </button>
    </div>
  );

  const body = (
    <div className={layout === 'list' ? 'flex flex-1 flex-col justify-center p-4 md:p-5' : 'p-4'}>
      <div className="flex items-baseline justify-between gap-3">
        <Price amount={property.base_price} from={property.currency} className="text-[20px] font-semibold tracking-tight text-[#111111]" />
        {rent ? <span className="text-xs text-[#5C5852]">{copy.perMonth}</span> : null}
      </div>
      <Link href={`/collection/${property.slug}`} className="mt-1 block text-sm font-medium text-[#111111] hover:underline">
        {title}
      </Link>
      <p className="mt-1 text-sm text-[#5C5852]">
        {city} · {hood}
        {property.category === 'terrain'
          ? ` · ${property.surface_max} m²`
          : ` · ${beds ? `${beds} ${copy.bedsShort}` : '—'} · ${baths.max ?? baths.min ?? '—'} ${copy.bathsShort} · ${property.surface_max} m²`}
      </p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        <span
          className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
            below ? 'border-[#111111] bg-[#111111] text-white' : 'border-[#E7E3DC] bg-[#FAF9F6] text-[#111111]'
          }`}
        >
          {pill}
        </span>
        {!rent ? (
          <span className="rounded-full border border-[#E7E3DC] px-2.5 py-1 text-[11px] font-medium text-[#5C5852]">
            {netYieldOf(property).toFixed(1)} % {copy.netYield}
          </span>
        ) : null}
        {golden ? (
          <span className="rounded-full border border-[#E7E3DC] px-2.5 py-1 text-[11px] font-medium text-[#5C5852]">{copy.goldenVisaPill}</span>
        ) : null}
        {verified ? (
          <span className="rounded-full border border-[#E7E3DC] px-2.5 py-1 text-[11px] font-medium text-[#5C5852]">{copy.verifiedPill}</span>
        ) : null}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {onQuickView ? (
          <button type="button" onClick={() => onQuickView(property)} className="rounded-full border border-[#E7E3DC] px-3 py-1.5 text-[11px] font-semibold">
            {copy.quickView}
          </button>
        ) : null}
        {onCompare ? (
          <button
            type="button"
            onClick={() => onCompare(property)}
            className={`rounded-full border px-3 py-1.5 text-[11px] font-semibold ${compared ? 'border-[#111111] bg-[#111111] text-white' : 'border-[#E7E3DC]'}`}
          >
            {compared ? copy.compare : copy.compareAdd}
          </button>
        ) : null}
      </div>
    </div>
  );

  return (
    <article
      onMouseEnter={() => onHover?.(property.slug)}
      onMouseLeave={() => onHover?.(null)}
      className={`group overflow-hidden rounded-[24px] border bg-white transition ${
        active ? 'border-[#111111]' : 'border-[#E7E3DC]'
      } ${layout === 'list' ? 'flex flex-col md:flex-row' : ''}`}
    >
      {media}
      {body}
    </article>
  );
}
