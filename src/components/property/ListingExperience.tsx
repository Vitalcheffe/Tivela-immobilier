'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';

const CollectionMap = dynamic(() => import('@/components/collection/CollectionMap').then((m) => m.CollectionMap), { ssr: false });
import { Price } from '@/components/ui/Price';
import { FloorPlan } from '@/components/brand/FloorPlan';
import { Simulator } from '@/components/property/Simulator';
import { bathroomsOf, floorsOf } from '@/lib/property';
import type { Property } from '@/lib/types';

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
    ? { photos: 'Show All Photos', mortgage: 'Calculate mortgage', plan: 'House plan', estimate: 'Smart estimate', contact: 'Contact Agent', agent: 'Tivela partner desk' }
    : locale === 'ar'
      ? { photos: 'كل الصور', mortgage: 'احسب القرض', plan: 'المخطط', estimate: 'التقدير', contact: 'تواصل مع الوكيل', agent: 'مكتب شركاء Tivela' }
      : { photos: 'Toutes les photos', mortgage: 'Calculer le crédit', plan: 'Plan', estimate: 'Estimation', contact: 'Contacter l’agent', agent: 'Bureau partenaires Tivela' };

  return (
    <div className="mx-auto max-w-[1440px] px-4 pb-24 pt-6 md:px-8">
      <h1 className="mb-4 text-3xl font-semibold tracking-tight">{title}</h1>
      <div id="photos" className="grid gap-2 md:grid-cols-4 md:grid-rows-2 md:h-[520px]">
        {mosaic.map((im, i) => (
          <button
            key={im.src + i}
            type="button"
            onClick={() => setLightbox(i)}
            className={`relative overflow-hidden rounded-2xl bg-surface ${i === 0 ? 'md:col-span-2 md:row-span-2 min-h-[280px]' : 'hidden md:block'} ${mosaic.length < 4 && i === mosaic.length - 1 ? 'md:col-span-2' : ''}`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={im.src} alt={im.alt} className="absolute inset-0 h-full w-full object-cover" />
            {i === mosaic.length - 1 ? <span className="absolute bottom-3 end-3 rounded-md bg-ink px-3 py-2 text-xs font-semibold text-white">{copy.photos}</span> : null}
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
            <a href="#map" className="block hover:text-ink">{locale === 'en' ? 'On map' : 'Carte'}</a>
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
                  <p className="text-xs text-muted">Vérification plateforme · démo</p>
                </div>
                <a href="#contact" className="btn-primary !py-2">{copy.contact}</a>
              </div>
            </div>
            <div>
              <p className="text-2xl font-semibold">
                {property.surface_max} m² · {floorsOf(property) || '—'} floors · {property.bedrooms_max ?? '—'} beds · {baths.max ?? '—'} baths
              </p>
              <p className="mt-4 text-sm leading-6 text-muted">{title}</p>
            </div>
          </div>

          <section id="description" className="py-10">
            <h2 className="text-2xl font-semibold">Description</h2>
            <p className="mt-4 max-w-3xl text-[15px] leading-7 text-ink/80">{description}</p>
          </section>

          <section id="plan" className="py-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-2xl font-semibold">{copy.plan}</h2>
            </div>
            <div className="flex gap-4 overflow-x-auto pb-2">
              {[0, 1, 2].slice(0, Math.max(1, floorsOf(property) || 1)).map((n) => (
                <div key={n} className="min-w-[280px] overflow-hidden rounded-2xl border border-line">
                  <FloorPlan variant={n} label={`Floor ${n + 1}`} />
                </div>
              ))}
            </div>
          </section>

          <section id="estimate" className="py-8">
            <SmartEstimate property={property} locale={locale} />
          </section>

          <section id="map" className="py-6">
            <h2 className="text-2xl font-semibold">{locale === 'en' ? 'On map' : 'Carte'}</h2>
            <div className="mt-4 h-72 overflow-hidden rounded-2xl border border-line">
              <CollectionMap properties={[property]} />
            </div>
          </section>

          <section id="contact" className="rounded-2xl border border-line p-6">
            <p className="font-semibold">{copy.contact}</p>
            <p className="mt-2 text-sm text-muted">La demande est enregistrée comme lead. Aucun agent salarié Tivela n’est assigné automatiquement.</p>
          </section>
        </div>
      </div>

      {mortgage ? (
        <div className="fixed inset-0 z-[80] grid place-items-center bg-black/40 p-4" onClick={() => setMortgage(false)}>
          <div className="max-h-[90vh] w-full max-w-3xl overflow-auto rounded-2xl bg-white p-4" onClick={(e) => e.stopPropagation()}>
            <Simulator property={property} />
            <button type="button" className="btn-secondary mt-4" onClick={() => setMortgage(false)}>Fermer</button>
          </div>
        </div>
      ) : null}

      {lightbox !== null ? (
        <div className="fixed inset-0 z-[90] grid place-items-center bg-black/90 p-4" onClick={() => setLightbox(null)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={images[lightbox]?.src} alt="" className="max-h-full max-w-full object-contain" onClick={(e) => e.stopPropagation()} />
          <button type="button" className="absolute end-6 top-6 text-white" onClick={() => setLightbox(null)}>Fermer</button>
          <button type="button" className="absolute start-6 text-2xl text-white" onClick={(e) => { e.stopPropagation(); setLightbox((lightbox - 1 + images.length) % images.length); }}>‹</button>
          <button type="button" className="absolute end-6 text-2xl text-white" onClick={(e) => { e.stopPropagation(); setLightbox((lightbox + 1) % images.length); }}>›</button>
        </div>
      ) : null}
    </div>
  );
}

function SmartEstimate({ property, locale }: { property: Property; locale: 'fr' | 'en' | 'ar' }) {
  const low = Math.round(property.base_price * 0.92);
  const high = Math.round(property.base_price * 1.08);
  const points = [0.86, 0.9, 0.94, 0.97, 1, 1.03, 1.06].map((f, i) => {
    const x = 20 + i * 46;
    const y = 150 - f * 90;
    return `${x},${y}`;
  });
  return (
    <div>
      <h2 className="text-2xl font-semibold">{locale === 'en' ? 'Smart estimate' : 'Estimation'}</h2>
      <div className="relative mt-4 rounded-2xl border border-line p-4">
        <svg viewBox="0 0 340 180" className="h-48 w-full">
          <polyline fill="none" stroke="#111" strokeWidth="2" points={points.join(' ')} />
          {['2020', '2021', '2022', '2023', '2024', '2025', '2026'].map((y, i) => (
            <text key={y} x={12 + i * 46} y="172" fontSize="10" fill="#6B6B6B">{y}</text>
          ))}
        </svg>
        <div className="absolute end-6 top-8 w-64 rounded-2xl border border-line bg-white p-4 shadow-lift">
          <div className="flex justify-between text-[11px] text-muted"><span>{locale === 'en' ? 'Lower price' : 'Prix bas'}</span><span>{locale === 'en' ? 'Higher price' : 'Prix haut'}</span></div>
          <div className="mt-2 h-1.5 rounded-full bg-surface">
            <div className="ms-[18%] h-1.5 w-[54%] rounded-full bg-yield" />
          </div>
          <p className="mt-3 text-sm font-semibold">
            <Price amount={low} from={property.currency} compact={false} /> – <Price amount={high} from={property.currency} compact={false} />
          </p>
          <p className="mt-3 text-xs font-semibold">{locale === 'en' ? 'What affects the price' : 'Ce qui influence le prix'}</p>
          <ul className="mt-2 space-y-1 text-xs text-muted">
            <li>✓ surface et standing</li>
            <li>✓ quartier et liquidité</li>
          </ul>
          <button type="button" className="btn-primary mt-4 w-full !py-2">{locale === 'en' ? 'Evaluation details' : 'Détail de l’estimation'}</button>
        </div>
      </div>
    </div>
  );
}
