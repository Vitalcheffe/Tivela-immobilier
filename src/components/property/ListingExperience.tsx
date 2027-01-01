'use client';

import { useState } from 'react';
import { Price } from '@/components/ui/Price';
import { Simulator } from '@/components/property/Simulator';
import { PropertyMapPanel } from '@/components/property/PropertyMapPanel';
import { TransactionDossier } from '@/components/property/TransactionDossier';
import { PrivateVisitForm } from '@/components/property/PrivateVisitForm';
import { bathroomsOf, floorsOf, listingIntentOf } from '@/lib/property';
import type { Property } from '@/lib/types';
import { SmartEstimateWidget } from '@/components/estimate/SmartEstimateWidget';
import { FavoriteButton } from '@/components/property/FavoriteButton';
import { PropertyGallery } from '@/components/property/PropertyGallery';
import { PropertyStickyBar } from '@/components/property/PropertyStickyBar';
import { ShareListing } from '@/components/property/ShareListing';
import { NearbyPois } from '@/components/property/NearbyPois';
import { InvestCalculator } from '@/features/invest/InvestCalculator';
import { PropertyCard } from '@/components/collection/PropertyCard';
import { Link } from '@/i18n/navigation';
import { propertyCopy } from './copy';
import type { PropertyLocale } from './dossier-math';

export function ListingExperience({
  property,
  title,
  description,
  images,
  locale,
  similar = [],
  zoneMedian = null
}: {
  property: Property;
  title: string;
  description: string;
  images: { src: string; alt: string }[];
  locale: PropertyLocale;
  similar?: Property[];
  zoneMedian?: { medianPricePerSqm: number; source: string | null; currency: string; grossYieldPct: number } | null;
}) {
  const copy = propertyCopy(locale);
  const [mortgage, setMortgage] = useState(false);
  const intent = listingIntentOf(property);
  const baths = bathroomsOf(property);
  const statusLabel =
    intent === 'rent'
      ? copy.rent
      : property.status === 'exception'
        ? copy.offMarket
        : property.category === 'off_plan' || property.status === 'off_plan'
          ? copy.offPlan
          : copy.available;

  const headline = title.split(' ');
  const last = headline.slice(-1).join(' ');
  const lead = headline.slice(0, -1).join(' ');

  return (
    <div className="bg-[#FAF9F6] text-[#111111]">
      <div className="mx-auto max-w-[1180px] px-4 pb-36 pt-6 md:px-8 md:pb-24">
        <div className="mb-4 flex flex-wrap gap-2">
          <span className="border border-[#E7E3DC] bg-white px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em]">{statusLabel}</span>
          <span className="border border-[#E7E3DC] bg-white px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em]">{property.city}</span>
          {property.is_demo ? (
            <span className="border border-[#E7E3DC] bg-white px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C5852]">{copy.demo}</span>
          ) : null}
        </div>
        <h1 className="mb-4 font-display text-[clamp(1.8rem,7vw,3rem)] font-semibold leading-tight md:text-5xl">
          {lead} <em className="font-editorial">{last}</em>
        </h1>
        <div id="photos">
          <PropertyGallery images={images} allLabel={copy.photos} />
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
                {zoneMedian && property.surface_max > 0 ? (
                  <p className="mt-3 text-sm text-[#5C5852]">
                    {Math.round(property.base_price / property.surface_max)} {property.currency}/m²
                    {' · '}
                    {locale === 'en' ? 'zone median' : locale === 'ar' ? 'وسيط المنطقة' : 'médiane zone'}{' '}
                    {Math.round(zoneMedian.medianPricePerSqm)} {zoneMedian.currency}
                    {zoneMedian.source ? ` · ${zoneMedian.source}` : ''}
                    {zoneMedian.grossYieldPct > 0
                      ? ` · ${locale === 'en' ? 'yield' : locale === 'ar' ? 'مردود' : 'rendement'} ${zoneMedian.grossYieldPct} %`
                      : ''}
                  </p>
                ) : null}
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
                    <ShareListing title={title} locale={locale} />
                  </div>
                ) : (
                  <div className="mt-3 flex flex-wrap gap-3">
                    <FavoriteButton slug={property.slug} locale={locale} />
                    <ShareListing title={title} locale={locale} />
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
              <section id="investir" className="py-8">
                <h2 className="font-display text-3xl font-semibold">
                  {locale === 'en' ? 'Investor calculator' : locale === 'ar' ? 'حاسبة المستثمر' : 'Calculateur investisseur'}
                </h2>
                <div className="mt-5">
                  <InvestCalculator
                    locale={locale}
                    initial={{
                      country: property.currency === 'AED' ? 'AE' : 'MA',
                      price: property.base_price,
                      surface: property.surface_max || property.surface_min || 120,
                      monthlyRentLong: property.estimated_yield > 0 ? Math.round((property.base_price * property.estimated_yield) / 100 / 12) : 0
                    }}
                  />
                </div>
              </section>
            ) : null}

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
            <NearbyPois lat={property.lat} lng={property.lng} locale={locale} />

            {similar.length > 0 ? (
              <section className="py-8">
                <h2 className="font-display text-3xl font-semibold">
                  {locale === 'en' ? 'Similar homes' : locale === 'ar' ? 'عقارات مشابهة' : 'Biens similaires'}
                </h2>
                <div className="mt-5 grid gap-4 md:grid-cols-2">
                  {similar.map((item) => (
                    <PropertyCard key={item.id} property={item} />
                  ))}
                </div>
              </section>
            ) : null}

            <div className="pt-4" id="contact">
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

      <PropertyStickyBar property={property} title={title} />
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
