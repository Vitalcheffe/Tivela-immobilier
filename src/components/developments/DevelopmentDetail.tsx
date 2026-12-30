'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import { formatNumber } from '@/lib/currency';
import { BrochureLeadForm } from '@/components/developments/BrochureLeadForm';
import { PaymentPlanCalculator } from '@/components/developments/PaymentPlanCalculator';
import { ProgrammeMap } from '@/components/developments/ProgrammeMapLoader';
import { CinematicVideo } from '@/components/media/CinematicVideo';
import { DETAIL_COPY } from '@/components/developments/copy';
import {
  programmeAmenities,
  programmeDescription,
  programmeTitle,
  type OffPlanProgramme,
  type ProgrammeLocale
} from '@/lib/programmes';

export function DevelopmentDetail({ locale, programme }: { locale: ProgrammeLocale; programme: OffPlanProgramme }) {
  const t = DETAIL_COPY[locale];
  const title = programmeTitle(programme, locale);
  const description = programmeDescription(programme, locale);
  const amenities = programmeAmenities(programme, locale);
  const [active, setActive] = useState(0);
  const gallery = programme.gallery;
  const current = gallery[active] ?? gallery[0];

  return (
    <div className="bg-[#FAF9F6] pb-24">
      <div className="relative min-h-[62vh] overflow-hidden bg-[#111111]">
        {programme.heroVideoUrl ? (
          <CinematicVideo src={programme.heroVideoUrl} poster={programme.coverSrc} />
        ) : (
          <Image src={programme.coverSrc} alt={title} fill priority sizes="100vw" className="object-cover" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/70 via-[#111111]/15 to-transparent" />
        <div className="relative mx-auto flex min-h-[62vh] max-w-[1180px] flex-col justify-end px-4 pb-10 pt-28 md:px-8">
          <Link href="/programmes" className="text-sm text-white/80">← {t.back}</Link>
          <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/75">
            {programme.developerName || t.developer} · {programme.city}
            {programme.zone ? ` · ${programme.zone}` : ''}
          </p>
          <h1 className="mt-3 max-w-4xl font-display text-4xl font-semibold tracking-tight text-white md:text-6xl">{title}</h1>
          {programme.isSample ? (
            <p className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-white/80">{t.demo}</p>
          ) : null}
        </div>
      </div>

      <div className="mx-auto max-w-[1180px] px-4 py-10 md:px-8">
        <div className="grid gap-4 md:grid-cols-4">
          {programme.priceFrom != null ? (
            <div className="rounded-[24px] border border-[#E7E3DC] bg-white p-5">
              <p className="text-xs text-[#5C5852]">{t.from}</p>
              <p className="mt-2 text-2xl font-semibold tabular-nums">{formatNumber(programme.priceFrom, locale)} {programme.currency}</p>
            </div>
          ) : null}
          {programme.delivery ? (
            <div className="rounded-[24px] border border-[#E7E3DC] bg-white p-5">
              <p className="text-xs text-[#5C5852]">{t.delivery}</p>
              <p className="mt-2 text-2xl font-semibold">{programme.delivery}</p>
            </div>
          ) : null}
          {programme.unitsAvailable != null && programme.unitsTotal != null ? (
            <div className="rounded-[24px] border border-[#E7E3DC] bg-white p-5">
              <p className="text-xs text-[#5C5852]">{t.availability}</p>
              <p className="mt-2 text-2xl font-semibold tabular-nums">{programme.unitsAvailable} / {programme.unitsTotal}</p>
            </div>
          ) : null}
          {programme.progressPct != null ? (
            <div className="rounded-[24px] border border-[#E7E3DC] bg-white p-5">
              <p className="text-xs text-[#5C5852]">{locale === 'en' ? 'Construction' : locale === 'ar' ? 'البناء' : 'Chantier'}</p>
              <p className="mt-2 text-2xl font-semibold tabular-nums">{programme.progressPct}%</p>
            </div>
          ) : null}
        </div>

        {description ? <p className="mt-10 max-w-3xl text-base leading-8 text-[#5C5852]">{description}</p> : null}

        {gallery.length > 0 ? (
          <section className="mt-12">
            <h2 className="font-display text-3xl font-semibold tracking-tight">{t.gallery}</h2>
            <div className="relative mt-5 aspect-[16/9] overflow-hidden rounded-[28px] border border-[#E7E3DC] bg-white">
              {current ? (
                <Image
                  src={current.src}
                  alt={locale === 'ar' ? current.alt_ar : locale === 'en' ? current.alt_en : current.alt_fr}
                  fill
                  sizes="100vw"
                  className="object-cover"
                />
              ) : null}
            </div>
            <div className="mt-3 flex gap-2 overflow-x-auto">
              {gallery.map((item, index) => (
                <button
                  key={`${item.src}-${index}`}
                  type="button"
                  onClick={() => setActive(index)}
                  className={`relative h-20 w-28 shrink-0 overflow-hidden rounded-2xl border ${index === active ? 'border-[#111111]' : 'border-[#E7E3DC]'}`}
                >
                  <Image src={item.src} alt="" fill sizes="112px" className="object-cover" />
                </button>
              ))}
            </div>
          </section>
        ) : null}

        {programme.milestones.length > 0 ? (
          <section className="mt-12">
            <h2 className="font-display text-3xl font-semibold tracking-tight">
              {locale === 'en' ? 'Construction milestones' : locale === 'ar' ? 'مراحل البناء' : 'Jalons de chantier'}
            </h2>
            <ol className="mt-6 space-y-3">
              {programme.milestones.map((step) => (
                <li key={step.id} className="rounded-[20px] border border-[#E7E3DC] bg-white p-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-semibold">{locale === 'ar' ? step.label_ar : locale === 'en' ? step.label_en : step.label_fr}</p>
                    <p className="text-sm text-[#5C5852]">{step.date ?? '—'}</p>
                  </div>
                  <div className="mt-3 h-1 overflow-hidden rounded-full bg-[#E7E3DC]">
                    <div className="h-full bg-[#111111]" style={{ width: `${Math.min(100, step.progress_pct)}%` }} />
                  </div>
                </li>
              ))}
            </ol>
          </section>
        ) : null}

        {programme.unitTypes.length > 0 ? (
          <section className="mt-12">
            <h2 className="font-display text-3xl font-semibold tracking-tight">{t.availability}</h2>
            <div className="mt-5 overflow-x-auto rounded-[24px] border border-[#E7E3DC] bg-white">
              <table className="min-w-full text-start text-sm">
                <thead className="border-b border-[#E7E3DC] text-[11px] uppercase tracking-[0.14em] text-[#5C5852]">
                  <tr>
                    <th className="px-4 py-3 font-semibold">{t.type}</th>
                    <th className="px-4 py-3 font-semibold">{t.surface}</th>
                    <th className="px-4 py-3 font-semibold">{t.from}</th>
                    <th className="px-4 py-3 font-semibold">{t.stock}</th>
                  </tr>
                </thead>
                <tbody>
                  {programme.unitTypes.map((unit) => (
                    <tr key={unit.id} className="border-b border-[#E7E3DC] last:border-0">
                      <td className="px-4 py-3 font-semibold">{locale === 'ar' ? unit.name_ar : locale === 'en' ? unit.name_en : unit.name_fr}</td>
                      <td className="px-4 py-3 tabular-nums">{unit.surface_min}–{unit.surface_max} m²</td>
                      <td className="px-4 py-3 tabular-nums">
                        {formatNumber(unit.price_from, locale)}
                        {unit.price_to ? ` – ${formatNumber(unit.price_to, locale)}` : ''} {unit.currency}
                      </td>
                      <td className="px-4 py-3 tabular-nums">{unit.available ?? '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : null}

        {programme.floorPlans.length > 0 ? (
          <section className="mt-12">
            <h2 className="font-display text-3xl font-semibold tracking-tight">{t.brochure}</h2>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {programme.floorPlans.map((plan) => (
                <figure key={plan.id} className="overflow-hidden rounded-[24px] border border-[#E7E3DC] bg-white p-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={plan.src} alt={locale === 'ar' ? plan.label_ar : locale === 'en' ? plan.label_en : plan.label_fr} className="w-full" />
                  <figcaption className="mt-3 text-sm text-[#5C5852]">
                    {locale === 'ar' ? plan.label_ar : locale === 'en' ? plan.label_en : plan.label_fr}
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        ) : null}

        {amenities.length > 0 ? (
          <section className="mt-12">
            <h2 className="font-display text-3xl font-semibold tracking-tight">{t.amenities}</h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {amenities.map((item) => (
                <li key={item} className="rounded-full border border-[#E7E3DC] bg-white px-3 py-1.5 text-sm">{item}</li>
              ))}
            </ul>
          </section>
        ) : null}

        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          {programme.priceFrom != null ? (
            <PaymentPlanCalculator locale={locale} plan={programme.paymentPlan} price={programme.priceFrom} currency={programme.currency} />
          ) : null}
          <BrochureLeadForm locale={locale} projectSlug={programme.slug} projectTitle={title} />
        </div>

        {programme.lat != null && programme.lng != null ? (
          <section className="mt-12">
            <h2 className="font-display text-3xl font-semibold tracking-tight">
              {locale === 'en' ? 'Location' : locale === 'ar' ? 'الموقع' : 'Localisation'}
            </h2>
            <div className="mt-5 h-[380px]">
              <ProgrammeMap lat={programme.lat} lng={programme.lng} label={programme.city} country={programme.country} />
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}
