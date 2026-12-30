'use client';

import { useEffect } from 'react';
import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import { Price } from '@/components/ui/Price';
import { coverOf } from '@/lib/property';
import type { Property } from '@/lib/types';
import { cityLabelOf, hoodLabelOf, titleOf } from './catalog';
import { COLLECTION_COPY, type CollectionLocale } from './copy';

export function QuickView({
  property,
  locale,
  onClose
}: {
  property: Property | null;
  locale: CollectionLocale;
  onClose: () => void;
}) {
  const copy = COLLECTION_COPY[locale];
  useEffect(() => {
    if (!property) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [property, onClose]);
  if (!property) return null;
  const title = titleOf(property, locale);
  return (
    <div className="fixed inset-0 z-[70] grid place-items-end bg-[#111111]/40 p-3 md:place-items-center" role="dialog" aria-modal="true" aria-label={copy.quickView}>
      <button type="button" className="absolute inset-0" aria-label={copy.close} onClick={onClose} />
      <div className="relative z-10 w-full max-w-3xl overflow-hidden rounded-[28px] border border-[#E7E3DC] bg-white">
        <div className="grid md:grid-cols-2">
          <div className="relative min-h-[240px]">
            <Image src={coverOf(property)} alt={title} fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
          </div>
          <div className="p-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">
              {cityLabelOf(property.city, locale)} · {hoodLabelOf(property, locale)}
            </p>
            <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight">{title}</h2>
            <Price amount={property.base_price} from={property.currency} className="mt-4 block text-xl font-semibold" />
            <p className="mt-3 text-sm leading-6 text-[#5C5852]">
              {property.surface_min}–{property.surface_max} m²
              {property.delivery ? ` · ${property.delivery}` : ''}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href={`/collection/${property.slug}`} className="btn-primary">{copy.openListing}</Link>
              <button type="button" onClick={onClose} className="btn-secondary">{copy.close}</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
