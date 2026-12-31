'use client';

import { useLocale } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { useFavorites } from '@/components/providers/FavoritesProvider';
import type { Property } from '@/lib/types';
import { PropertyCard } from '@/components/collection/PropertyCard';

const COPY = {
  fr: { title: 'Favoris', empty: 'Aucun bien n’est encore enregistré. Ouvrez la recherche pour en ajouter.', search: 'Rechercher' },
  en: { title: 'Saved homes', empty: 'No home is saved yet. Open search to add one.', search: 'Search' },
  ar: { title: 'المفضلة', empty: 'لا يوجد عقار محفوظ بعد. افتح البحث لإضافة عقار.', search: 'بحث' }
} as const;

export function FavoritesView({ properties }: { properties: Property[] }) {
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  const { ids } = useFavorites();
  const copy = COPY[locale];
  const saved = properties.filter((property) => ids.includes(property.slug));

  return (
    <div className="mx-auto max-w-[1180px] px-4 py-8 md:px-8">
      <h1 className="font-display text-[clamp(1.8rem,6vw,3rem)] font-semibold tracking-tight">{copy.title}</h1>
      {saved.length === 0 ? (
        <div className="mt-8 rounded-[28px] border border-[#E7E3DC] bg-white p-6">
          <p className="text-sm leading-6 text-[#5C5852]">{copy.empty}</p>
          <Link href="/collection" className="btn-primary mt-5 inline-flex min-h-11">
            {copy.search}
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {saved.map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>
      )}
    </div>
  );
}
