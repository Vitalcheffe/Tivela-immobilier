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

const CITY: Record<string, Record<'fr' | 'en' | 'ar', string>> = {
  casablanca: { fr: 'Casablanca', en: 'Casablanca', ar: 'الدار البيضاء' },
  marrakech: { fr: 'Marrakech', en: 'Marrakesh', ar: 'مراكش' },
  tanger: { fr: 'Tanger', en: 'Tangier', ar: 'طنجة' },
  dubai: { fr: 'Dubaï', en: 'Dubai', ar: 'دبي' }
};

export function PropertyCard({ property }: { property: Property; active?: boolean; onHover?: (slug: string | null) => void }) {
  const locale = useLocale() as Locale;
  const { isFavorite, toggleFavorite } = useFavorites();
  const title = locale === 'ar' ? property.title_ar : locale === 'en' ? property.title_en : property.title_fr;
  const baths = bathroomsOf(property);
  const beds = property.bedrooms_max ?? property.bedrooms_min;
  const saved = isFavorite(property.slug);
  const rent = listingIntentOf(property) === 'rent';
  const city = CITY[property.city]?.[locale] ?? property.city;
  const bedsLabel = locale === 'en' ? 'bd' : locale === 'ar' ? 'غرف' : 'ch.';
  const bathsLabel = locale === 'en' ? 'ba' : locale === 'ar' ? 'حمام' : 'sdb';

  return (
    <article className="group overflow-hidden rounded-[28px] bg-white shadow-card">
      <div className="relative aspect-[4/3] overflow-hidden">
        <Link href={`/collection/${property.slug}`} className="absolute inset-0">
          <Image src={coverOf(property)} alt={title} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover transition duration-500 group-hover:scale-[1.04]" />
        </Link>
        <span className={`absolute start-3 top-3 ${property.status === 'exception' ? 'pill-lilac' : property.status === 'off_plan' || property.category === 'off_plan' ? 'pill-peach' : 'pill-mint'}`}>
          {property.status === 'exception' ? 'Off-Market' : property.status === 'off_plan' || property.category === 'off_plan' ? (property.delivery ? `Off-Plan ${property.delivery}` : 'Off-Plan') : (locale === 'ar' ? 'متاح' : locale === 'en' ? 'Available' : 'Disponible')}
        </span>
        <button
          type="button"
          aria-label={saved ? 'Saved' : 'Save'}
          onClick={() => toggleFavorite(property.slug)}
          className="absolute end-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/95"
        >
          <Heart size={16} className={saved ? 'fill-ink text-ink' : 'text-ink'} />
        </button>
      </div>
      <div className="p-4">
        <div className="flex items-baseline justify-between gap-3">
          <Price amount={property.base_price} from={property.currency} className="text-[20px] font-semibold tracking-tight" />
          {rent ? <span className="text-xs text-muted">/ mois</span> : null}
        </div>
        <Link href={`/collection/${property.slug}`} className="mt-1 block text-sm font-medium text-ink/85 hover:text-ink">{title}</Link>
        <p className="mt-1 text-sm text-muted">
          {city}
          {property.category === 'terrain'
            ? ` · ${property.surface_max} m²`
            : ` · ${beds ? `${beds} ${bedsLabel}` : '—'} · ${baths.max ?? baths.min ?? '—'} ${bathsLabel} · ${property.surface_max} m²`}
        </p>
      </div>
    </article>
  );
}
