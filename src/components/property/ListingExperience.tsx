'use client';

import { useEffect, useState } from 'react';
import { Price } from '@/components/ui/Price';
import { Simulator } from '@/components/property/Simulator';
import { PropertyMapPanel } from '@/components/property/PropertyMapPanel';
import { TransactionDossier } from '@/components/property/TransactionDossier';
import { PrivateVisitForm } from '@/components/property/PrivateVisitForm';
import { bathroomsOf, floorsOf, listingIntentOf } from '@/lib/property';
import type { Property } from '@/lib/types';
import { SmartEstimateWidget } from '@/components/estimate/SmartEstimateWidget';
import { FavoriteButton } from '@/components/property/FavoriteButton';
import { Link } from '@/i18n/navigation';
import { propertyCopy } from './copy';
import type { PropertyLocale } from './dossier-math';

export function ListingExperience({
  property,
  title,
  description,
  images,
  locale
}: {
  property: Property;
  title: string;
  description: string;
  images: { src: string; alt: string }[];
  locale: PropertyLocale;
}) {
  const copy = propertyCopy(locale);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [mortgage, setMortgage] = useState(false);
  const intent = listingIntentOf(property);
  const baths = bathroomsOf(property);
  const mosaic = images.slice(0, 4);
  const statusLabel =
    intent === 'rent'
      ? copy.rent
      : property.status === 'exception'
        ? copy.offMarket
        : property.category === 'off_plan' || property.status === 'off_plan'
          ? copy.offPlan
          : copy.available;

  useEffect(() => {
    if (lightbox === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(null);
      if (e.key === 'ArrowRight') setLightbox((i) => (i === null ? i : (i + 1) % images.length));
      if (e.key === 'ArrowLeft') setLightbox((i) => (i === null ? i : (i - 1 + images.length) % images.length));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightbox, images.length]);

  const headline = title.split(' ');
  const last = headline.slice(-1).join(' ');
  const lead = headline.slice(0, -1).join(' ');

  return (
    <div className="bg-[#FAF9F6] text-[#111111]">
      <div className="mx-auto max-w-[1180px] px-4 pb-24 pt-6 md:px-8">
        <div className="mb-4 flex flex-wrap gap-2">
          <span className="border border-[#E7E3DC] bg-white px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em]">{statusLabel}</span>
          <span className="border border-[#E7E3DC] bg-white px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em]">{property.city}</span>
          {property.is_demo ? (
            <span className="border border-[#E7E3DC] bg-white px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C5852]">{copy.demo}</span>
          ) : null}
        </div>
        <h1 className="mb-4 font-display text-4xl font-semibold leading-tight md:text-5xl">
          {lead} <em className="font-editorial">{last}</em>
        </h1>
        <div id="photos" className="grid gap-2 md:grid-cols-4 md:grid-rows-2 md:h-[520px]">
          {mosaic.map((im, i) => (
            <button
              key={im.src + i}
              type="button"
              onClick={() => setLightbox(i)}
              className={`relative overflow-hidden border border-[#E7E3DC] bg-white ${i === 0 ? 'md:col-span-2 md:row-span-2 min-h-[280px]' : 'hidden md:block'} ${mosaic.length === 3 && i > 0 ? 'md:col-span-2' : ''} ${mosaic.length >= 4 && i === 3 ? 'md:col-span-2' : ''}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={im.src} alt={im.alt} className="absolute inset-0 h-full w-full object-cover" />
              {i === mosaic.length - 1 ? (
                <span className="absolute bottom-3 end-3 bg-[#111111] px-3 py-2 text-xs font-semibold text-white">{copy.photos}</span>
              ) : null}
            </button>
          ))}
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-[180px_1fr]">
          <nav className="hidden lg:block">
            <div className="sticky top-28 space-y-3 text-sm text-[#5C5852]">
              <a href="#photos" className="block hover:text-[#111111]">{copy.photosNav}</a>
              <a href="#description" className="block hover:text-[#111111]">{copy.description}</a>
              <a href="#specs" className="block hover:text-[#111111]">{copy.specs}</a>
              <a href="#dossier" className="block font-medium text-[#111111]">→ {copy.dossier}</a>
              <a href="#estimate" className="block hover:text-[#111111]">{copy.estimate}</a>
              <a href="#map" className="block hover:text-[#111111]">{copy.map}</a>
              <a href="#contact" className="block hover:text-[#111111]">{copy.visit}</a>
            </div>
          </nav>

          <div>
            <div className="grid gap-8 border-b border-[#E7E3DC] pb-8 md:grid-cols-2">
              <div>
                <Price amount={property.base_price} from={property.currency} compact={false} className="text-5xl font-semibold tracking-tight" />
                {intent !== 'rent' ? (
                  <div className="mt-3 flex flex-wrap gap-3">
                    <button type="button" onClick={() => setMortgage(true)} className="text-sm underline underline-offset-4">
                      {copy.mortgage}
                    </button>
                    <Link
                      href={property.currency === 'AED' ? '/simulateur?tab=uae' : '/simulateur?tab=credit'}
                      className="text-sm underline underline-offset-4"
                    >
                      {locale === 'en' ? 'Full simulator' : locale === 'ar' ? 'المحاكي الكامل' : 'Simulateur complet'}
                    </Link>
                    <FavoriteButton slug={property.slug} locale={locale} />
                  </div>
                ) : (
                  <div className="mt-3">
                    <FavoriteButton slug={property.slug} locale={locale} />
                  </div>
                )}
                <div className="mt-6 flex items-center gap-3">
                  <div>
                    <p className="text-sm font-semibold">{copy.agent}</p>
                    <p className="text-xs text-[#5C5852]">{copy.verified}</p>
                  </div>
                  <a href="#contact" className="inline-flex border border-[#111111] bg-[#111111] px-4 py-2 text-sm font-semibold text-white">
                    {copy.contact}
                  </a>
                </div>
              </div>
              <div>
                <div className="flex flex-wrap gap-2">
                  {[
                    `${property.surface_max} m²`,
                    `${floorsOf(property) || '—'} ${floorsOf(property) === 1 ? copy.floorOne : copy.floors}`,
                    `${property.bedrooms_max ?? '—'} ${copy.beds}`,
                    `${baths.max ?? '—'} ${copy.baths}`
                  ].map((item) => (
                    <span key={item} className="border border-[#E7E3DC] bg-white px-3 py-1.5 text-sm font-semibold">
                      {item}
                    </span>
                  ))}
                </div>
                <p className="mt-4 text-sm leading-6 text-[#5C5852]">{title}</p>
              </div>
            </div>

            <section id="description" className="py-10">
              <h2 className="font-display text-3xl font-semibold">{copy.description}</h2>
              <p className="mt-4 max-w-3xl text-[15px] leading-7 text-[#111111]/80">{description}</p>
            </section>

            <section id="specs" className="border border-[#E7E3DC] bg-white p-5 md:p-7">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">{copy.specs}</p>
              <dl className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Spec label={copy.surface} value={`${property.surface_min}–${property.surface_max} m²`} />
                <Spec label={copy.beds} value={`${property.bedrooms_min ?? '—'}–${property.bedrooms_max ?? '—'}`} />
                <Spec label={copy.baths} value={`${baths.min ?? '—'}–${baths.max ?? '—'}`} />
                <Spec label={copy.delivery} value={property.delivery} />
              </dl>
            </section>

            <div className="py-10">
              <TransactionDossier property={property} locale={locale} />
            </div>

            {intent !== 'rent' ? (
              <section id="estimate" className="py-4">
                <SmartEstimateWidget
                  locale={locale}
                  compact
                  defaultCity={property.city}
                  defaultZone={property.neighborhood_slug}
                  defaultType={property.category === 'villa' ? 'villa' : property.category === 'penthouse' ? 'penthouse' : property.category === 'terrain' ? 'terrain' : 'apartment'}
                  defaultSurface={property.surface_max || property.surface_min || 120}
                  askingPrice={property.base_price}
                  askingCurrency={property.currency}
                />
              </section>
            ) : null}

            <PropertyMapPanel property={property} locale={locale} />

            <div className="pt-4">
              <PrivateVisitForm property={property} title={title} locale={locale} />
            </div>
          </div>
        </div>
      </div>

      {mortgage ? (
        <div className="fixed inset-0 z-[80] grid place-items-center bg-black/40 p-4" onClick={() => setMortgage(false)}>
          <div className="max-h-[90vh] w-full max-w-3xl overflow-auto border border-[#E7E3DC] bg-white p-4" onClick={(e) => e.stopPropagation()}>
            <Simulator property={property} />
            <button type="button" className="mt-4 border border-[#E7E3DC] px-4 py-2 text-sm" onClick={() => setMortgage(false)}>
              {copy.close}
            </button>
          </div>
        </div>
      ) : null}

      {lightbox !== null ? (
        <div className="fixed inset-0 z-[90] grid place-items-center bg-black/90 p-4" onClick={() => setLightbox(null)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={images[lightbox]?.src} alt="" className="max-h-full max-w-full object-contain" onClick={(e) => e.stopPropagation()} />
          <button type="button" className="absolute end-6 top-6 bg-white px-4 py-2 text-sm font-semibold text-[#111111]" onClick={() => setLightbox(null)}>
            {copy.close}
          </button>
          <button
            type="button"
            className="absolute start-4 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center bg-white text-2xl text-[#111111]"
            onClick={(e) => {
              e.stopPropagation();
              setLightbox((lightbox - 1 + images.length) % images.length);
            }}
          >
            ‹
          </button>
          <button
            type="button"
            className="absolute end-4 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center bg-white text-2xl text-[#111111]"
            onClick={(e) => {
              e.stopPropagation();
              setLightbox((lightbox + 1) % images.length);
            }}
          >
            ›
          </button>
        </div>
      ) : null}
    </div>
  );
}

function Spec({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[11px] uppercase tracking-[0.12em] text-[#5C5852]">{label}</dt>
      <dd className="mt-1 text-sm font-semibold tabular-nums text-[#111111]">{value}</dd>
    </div>
  );
}
