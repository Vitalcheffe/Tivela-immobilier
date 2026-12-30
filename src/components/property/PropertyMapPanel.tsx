'use client';

import dynamic from 'next/dynamic';
import { propertyCopy } from './copy';
import type { PropertyLocale } from './dossier-math';
import type { Property } from '@/lib/types';

const PropertyNeighborhoodMap = dynamic(
  () => import('./PropertyNeighborhoodMap').then((m) => m.PropertyNeighborhoodMap),
  {
    ssr: false,
    loading: () => <div className="h-[320px] w-full border border-[#E7E3DC] bg-[#FAF9F6] md:h-[440px]" />
  }
);

export function PropertyMapPanel({
  property,
  locale
}: {
  property: Property;
  locale: PropertyLocale;
}) {
  const copy = propertyCopy(locale);
  return (
    <section id="map" className="py-10">
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">{copy.map}</p>
      <h2 className="mt-2 font-display text-3xl font-semibold text-[#111111]">
        {copy.mapTitle.split(',')[0]}{' '}
        <em className="font-editorial">{copy.mapTitle.split(',').slice(1).join(',').trim()}</em>
      </h2>
      <p className="mt-3 max-w-2xl text-[15px] leading-7 text-[#5C5852]">{copy.mapLead}</p>
      <div className="mt-6">
        <PropertyNeighborhoodMap property={property} locale={locale} />
      </div>
    </section>
  );
}
