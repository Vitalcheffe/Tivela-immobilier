'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';

const CollectionMap = dynamic(() => import('@/components/collection/CollectionMap').then((m) => m.CollectionMap), { ssr: false });
import { Price } from '@/components/ui/Price';
import { FloorPlan } from '@/components/brand/FloorPlan';
import { Simulator } from '@/components/property/Simulator';
import { bathroomsOf, floorsOf } from '@/lib/property';
import type { Property } from '@/lib/types';
import { SmartEstimateWidget } from '@/components/estimate/SmartEstimateWidget';
import { getMarketZoneBySlug } from '@/data/zones';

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
  locale: 'fr' | 'en' | 'ar';
}) {
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [mortgage, setMortgage] = useState(false);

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
  const baths = bathroomsOf(property);
  const mosaic = images.slice(0, 4);
  const copy = locale === 'en'
    ? { photos: 'Show All Photos', mortgage: 'Calculate mortgage', plan: 'House plan', estimate: 'Smart estimate', contact: 'Contact Agent', agent: 'Tivela partner desk', verified: 'Platform check · demo', map: 'On map', close: 'Close', floors: 'floors', floorOne: 'floor', beds: 'beds', baths: 'baths', floor: 'Floor', available: 'Available' }
    : locale === 'ar'
      ? { photos: 'كل الصور', mortgage: 'احسب القرض', plan: 'المخطط', estimate: 'التقدير', contact: 'تواصل مع الوكيل', agent: 'مكتب شركاء Tivela', verified: 'تحقق المنصة · تجريبي', map: 'الخريطة', close: 'إغلاق', floors: 'طوابق', floorOne: 'طابق', beds: 'غرف', baths: 'حمامات', floor: 'طابق', available: 'متاح' }
      : { photos: 'Toutes les photos', mortgage: 'Calculer le crédit', plan: 'Plan', estimate: 'Estimation', contact: 'Contacter l’agent', agent: 'Bureau partenaires Tivela', verified: 'Vérification plateforme · démo', map: 'Carte', close: 'Fermer', floors: 'étages', floorOne: 'étage', beds: 'chambres', baths: 'salles de bain', floor: 'Étage', available: 'Disponible' };

  return (
    <div className="mx-auto max-w-[1180px] px-4 pb-24 pt-6 md:px-8">
      <div className="mb-4 flex flex-wrap gap-2">
        <span className="pill-mint">{property.status === 'exception' ? 'Off-Market' : property.category === 'off_plan' || property.status === 'off_plan' ? 'Off-Plan' : copy.available}</span>
        <span className="pill-lilac">{property.city}</span>
      </div>
      <h1 className="mb-4 font-display text-4xl font-semibold tracking-tight md:text-5xl">
        {title.split(' ').slice(0, -1).join(' ')}{' '}
        <em className="font-editorial">{title.split(' ').slice(-1)}</em>
      </h1>
      <div id="photos" className="grid gap-2 md:grid-cols-4 md:grid-rows-2 md:h-[520px]">
        {mosaic.map((im, i) => (
          <button
            key={im.src + i}
            type="button"
            onClick={() => setLightbox(i)}
            className={`relative overflow-hidden rounded-[24px] bg-surface ${i === 0 ? 'md:col-span-2 md:row-span-2 min-h-[280px]' : 'hidden md:block'} ${mosaic.length === 3 && i > 0 ? 'md:col-span-2' : ''} ${mosaic.length >= 4 && i === 3 ? 'md:col-span-2' : ''}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={im.src} alt={im.alt} className="absolute inset-0 h-full w-full object-cover" />
            {i === mosaic.length - 1 ? <span className="absolute bottom-3 end-3 rounded-full bg-ink px-3 py-2 text-xs font-semibold text-white">{copy.photos}</span> : null}
          </button>
        ))}
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[180px_1fr]">
        <nav className="hidden lg:block">
          <div className="sticky top-28 space-y-3 text-sm text-muted">
            <a href="#photos" className="block hover:text-ink">Photos</a>
            <a href="#description" className="block hover:text-ink">Description</a>
            <a href="#plan" className="block font-medium text-ink">→ {copy.plan}</a>
            <a href="#estimate" className="block hover:text-ink">{copy.estimate}</a>
            <a href="#map" className="block hover:text-ink">{copy.map}</a>
          </div>
        </nav>

        <div>
          <div className="grid gap-8 border-b border-line pb-8 md:grid-cols-2">
            <div>
              <Price amount={property.base_price} from={property.currency} compact={false} className="text-5xl font-semibold tracking-tight" />
              <button type="button" onClick={() => setMortgage(true)} className="mt-3 text-sm underline underline-offset-4">{copy.mortgage}</button>
              <div className="mt-6 flex items-center gap-3">
                <div>
                  <p className="text-sm font-semibold">{copy.agent}</p>
                  <p className="text-xs text-muted">{copy.verified}</p>
                </div>
                <a href="#contact" className="btn-primary !py-2">{copy.contact}</a>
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
                  <span key={item} className="rounded-full bg-white px-3 py-1.5 text-sm font-semibold shadow-card">{item}</span>
                ))}
              </div>
              <p className="mt-4 text-sm leading-6 text-muted">{title}</p>
            </div>
          </div>

          <section id="description" className="py-10">
            <h2 className="font-display text-3xl font-semibold">Description</h2>
            <p className="mt-4 max-w-3xl text-[15px] leading-7 text-ink/80">{description}</p>
          </section>

          <section id="plan" className="py-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-3xl font-semibold">{copy.plan}</h2>
            </div>
            <div className="flex gap-4 overflow-x-auto pb-2">
              {[0, 1, 2].slice(0, Math.max(1, floorsOf(property) || 1)).map((n) => (
                <div key={n} className="min-w-[340px] overflow-hidden rounded-[24px] bg-white p-4 shadow-card">
                  <p className="mb-2 text-sm font-semibold">{copy.floor} {n + 1}</p>
                  <div className="h-[260px]">
                    <FloorPlan variant={n} label={`${copy.floor} ${n + 1}`} />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section id="estimate" className="py-8">
            <SmartEstimateWidget
              locale={locale}
              compact
              defaultCity={property.city}
              defaultZone={getMarketZoneBySlug(property.neighborhood_slug)?.slug ?? property.neighborhood_slug}
              defaultType={property.category === 'villa' ? 'villa' : property.category === 'penthouse' ? 'penthouse' : property.category === 'terrain' ? 'terrain' : 'apartment'}
              defaultSurface={property.surface_max || property.surface_min || 120}
              askingPrice={property.base_price}
              askingCurrency={property.currency}
            />
          </section>

          <section id="map" className="py-6">
            <h2 className="font-display text-3xl font-semibold">{copy.map}</h2>
            <div className="mt-4 h-72 overflow-hidden rounded-[28px] bg-white shadow-card">
              <CollectionMap properties={[property]} />
            </div>
          </section>

          <section id="contact" className="rounded-[28px] bg-white p-6 shadow-card">
            <p className="font-semibold">{copy.contact}</p>
            <p className="mt-2 text-sm text-muted">La demande est enregistrée comme lead. Aucun agent salarié Tivela n’est assigné automatiquement.</p>
          </section>
        </div>
      </div>

      {mortgage ? (
        <div className="fixed inset-0 z-[80] grid place-items-center bg-black/40 p-4" onClick={() => setMortgage(false)}>
          <div className="max-h-[90vh] w-full max-w-3xl overflow-auto rounded-[28px] bg-white p-4" onClick={(e) => e.stopPropagation()}>
            <Simulator property={property} />
            <button type="button" className="btn-secondary mt-4" onClick={() => setMortgage(false)}>{copy.close}</button>
          </div>
        </div>
      ) : null}

      {lightbox !== null ? (
        <div className="fixed inset-0 z-[90] grid place-items-center bg-black/90 p-4" onClick={() => setLightbox(null)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={images[lightbox]?.src} alt="" className="max-h-full max-w-full object-contain" onClick={(e) => e.stopPropagation()} />
          <button type="button" className="absolute end-6 top-6 rounded-full bg-white/90 px-4 py-2 text-sm font-semibold text-ink" onClick={() => setLightbox(null)}>{copy.close}</button>
          <button type="button" className="absolute start-4 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-2xl text-ink" onClick={(e) => { e.stopPropagation(); setLightbox((lightbox - 1 + images.length) % images.length); }}>‹</button>
          <button type="button" className="absolute end-4 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-2xl text-ink" onClick={(e) => { e.stopPropagation(); setLightbox((lightbox + 1) % images.length); }}>›</button>
        </div>
      ) : null}
    </div>
  );
}
