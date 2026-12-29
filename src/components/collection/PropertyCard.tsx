'use client';

import { useLocale } from 'next-intl';
import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import { Heart } from 'lucide-react';
import { Price } from '@/components/ui/Price';
import { bathroomsOf, coverOf, listingIntentOf } from '@/lib/property';
import { useFavorites } from '@/components/providers/FavoritesProvider';
import type { Property } from '@/lib/types';
import type { Locale } from '@/i18n/routing';

export function PropertyCard({ property }: { property: Property; active?: boolean; onHover?: (slug: string | null) => void }) {
  const locale = useLocale() as Locale;
  const { isFavorite, toggleFavorite } = useFavorites();
  const title = locale === 'ar' ? property.title_ar : locale === 'en' ? property.title_en : property.title_fr;
  const baths = bathroomsOf(property);
  const beds = property.bedrooms_max ?? property.bedrooms_min;
  const saved = isFavorite(property.slug);
  const rent = listingIntentOf(property) === 'rent';

  return (
    <article className="group">
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-surface">
        <Link href={`/collection/${property.slug}`} className="absolute inset-0">
          <Image src={coverOf(property)} alt={title} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover transition duration-500 group-hover:scale-[1.03]" />
        </Link>
        <button
          type="button"
          aria-label={saved ? 'Saved' : 'Save'}
          onClick={() => toggleFavorite(property.slug)}
          className="absolute end-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/95"
        >
          <Heart size={16} className={saved ? 'fill-ink text-ink' : 'text-ink'} />
        </button>
      </div>
      <div className="pt-3">
        <div className="flex items-baseline justify-between gap-3">
          <Price amount={property.base_price} from={property.currency} className="text-[22px] font-semibold tracking-tight" />
          {rent ? <span className="text-xs text-muted">/ mois</span> : null}
        </div>
        <Link href={`/collection/${property.slug}`} className="mt-1 block text-sm text-ink/80 hover:text-ink">{title}</Link>
        <p className="mt-1 text-sm text-muted">
          {beds ? `${beds} bds` : '—'} · {baths.max ?? baths.min ?? '—'} ba · {property.surface_max} m²
        </p>
      </div>
    </article>
  );
}
