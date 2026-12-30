'use client';

import { Link } from '@/i18n/navigation';
import { Price } from '@/components/ui/Price';
import type { Property } from '@/lib/types';
import { titleOf } from './catalog';
import { COLLECTION_COPY, type CollectionLocale } from './copy';

export function CompareTray({
  properties,
  locale,
  onRemove,
  onClear
}: {
  properties: Property[];
  locale: CollectionLocale;
  onRemove: (slug: string) => void;
  onClear: () => void;
}) {
  const copy = COLLECTION_COPY[locale];
  if (properties.length === 0) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-[60] border-t border-[#E7E3DC] bg-white/95 px-4 py-3 pe-28 backdrop-blur md:pe-44">
      <div className="mx-auto flex max-w-[1240px] flex-wrap items-center gap-3">
        <p className="text-sm font-semibold">{copy.compare} · {properties.length}/3</p>
        <div className="flex flex-1 flex-wrap gap-2">
          {properties.map((property) => (
            <span key={property.slug} className="inline-flex items-center gap-2 rounded-full border border-[#E7E3DC] px-3 py-1.5 text-xs">
              {titleOf(property, locale)}
              <Price amount={property.base_price} from={property.currency} className="font-semibold" />
              <button type="button" onClick={() => onRemove(property.slug)} aria-label={copy.remove}>×</button>
            </span>
          ))}
        </div>
        {properties.length >= 2 ? (
          <Link href={`/collection/comparer?ids=${properties.map((item) => item.slug).join(',')}`} className="btn-primary !py-2">
            {copy.compareOpen}
          </Link>
        ) : null}
        <button type="button" onClick={onClear} className="text-xs font-semibold text-[#5C5852]">{copy.reset}</button>
      </div>
    </div>
  );
}
