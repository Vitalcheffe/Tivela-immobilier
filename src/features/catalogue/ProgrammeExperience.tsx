'use client';

import { useMemo, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { formatNumber, formatPercent } from '@/lib/currency';
import { SITE } from '@/lib/constants';
import { CinematicVideo } from '@/components/media/CinematicVideo';
import { LotSheet } from '@/features/offplan-immersive/LotSheet';
import type { ProgrammeLot } from '@/features/offplan-immersive/types';
import {
  programmeAmenities,
  programmeDescription,
  programmeStatusLabel,
  programmeTitle,
  type ProgrammeLocale
} from '@/lib/programmes';
import { zoneNameOf } from '@/lib/market/zone-label';
import type { CatalogueProgrammeBundle } from './types';
import { catalogueCopy } from './copy';
import { lotPricePerSqm, programmePricePerSqm, vsMedianPct } from './lot-grid';
import dynamic from 'next/dynamic';

const MasterplanBoard = dynamic(() => import('./MasterplanBoard').then((mod) => mod.MasterplanBoard), { ssr: false });
const UnitTypeExplorer = dynamic(() => import('./UnitTypeExplorer').then((mod) => mod.UnitTypeExplorer), { ssr: false });
const LotAvailabilityGrid = dynamic(() => import('./LotAvailabilityGrid').then((mod) => mod.LotAvailabilityGrid), { ssr: false });
const RichPaymentCalculator = dynamic(() => import('./RichPaymentCalculator').then((mod) => mod.RichPaymentCalculator), { ssr: false });
const PlanViewer = dynamic(() => import('./PlanViewer').then((mod) => mod.PlanViewer), { ssr: false });
const VivreIci = dynamic(() => import('./VivreIci').then((mod) => mod.VivreIci), { ssr: false });
const TourGallery = dynamic(() => import('./TourGallery').then((mod) => mod.TourGallery), { ssr: false });

export function ProgrammeExperience({ locale, bundle }: { locale: ProgrammeLocale; bundle: CatalogueProgrammeBundle }) {
  const t = catalogueCopy(locale);
  const { programme, immersive, zone } = bundle;
  const title = programmeTitle(programme, locale);
  const description = programmeDescription(programme, locale);
  const amenities = programmeAmenities(programme, locale);
  const [lot, setLot] = useState<ProgrammeLot | null>(null);
  const [hero, setHero] = useState(0);
  const [reserveOpen, setReserveOpen] = useState(false);
  const [visitOpen, setVisitOpen] = useState(false);
  const [alertOpen, setAlertOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [floorFilter, setFloorFilter] = useState<string | null>(null);

  const gallery = useMemo(() => {
    const fromMedia = immersive.media.filter((item) => item.kind === 'gallery').map((item) => ({
      src: item.url,
      alt: locale === 'ar' ? item.title_ar : locale === 'en' ? item.title_en : item.title_fr
    }));
    const fromProject = programme.gallery.map((item) => ({
      src: item.src,
      alt: locale === 'ar' ? item.alt_ar : locale === 'en' ? item.alt_en : item.alt_fr
    }));
    const merged = [...fromProject, ...fromMedia].filter((item, index, all) => all.findIndex((row) => row.src === item.src) === index);
    return merged.length ? merged : [{ src: programme.coverSrc, alt: title }];
  }, [immersive.media, programme.gallery, programme.coverSrc, locale, title]);

  const surfaces = immersive.lots.map((item) => item.surface).filter((value): value is number => value != null);
  const minSurface = surfaces.length ? Math.min(...surfaces) : programme.unitTypes[0]?.surface_min ?? null;
  const psm = programmePricePerSqm(programme.priceFrom, minSurface) ?? (immersive.lots[0] ? lotPricePerSqm(immersive.lots[0]) : null);
  const delta = vsMedianPct(psm, zone?.medianPricePerSqm ?? null);
  const floorSheet = immersive.sheets.find((item) => item.kind === 'floor' && item.image_url) ?? null;
  const galleryItems = [
    ...gallery.map((item) => ({ ...item, category: null as string | null })),
    ...immersive.media
      .filter((item) => item.kind === 'gallery')
      .map((item) => ({
        src: item.url,
        alt: locale === 'ar' ? item.title_ar : locale === 'en' ? item.title_en : item.title_fr,
        category: item.room_category ?? null
      }))
  ].filter((item, index, all) => all.findIndex((row) => row.src === item.src) === index);
  const wa = SITE.whatsappPhone
    ? `https://wa.me/${SITE.whatsappPhone}?text=${encodeURIComponent(title)}`
    : `https://wa.me/?text=${encodeURIComponent(title)}`;

  async function postLead(interest: string, form: HTMLFormElement) {
    const fd = new FormData(form);
    const res = await fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: String(fd.get('name') ?? ''),
        email: String(fd.get('email') ?? ''),
        phone: String(fd.get('phone') ?? ''),
        interest,
        interest_property: programme.slug,
        source: interest.startsWith('visite') ? 'rdv' : 'brochure'
      })
    });
    setMessage(res.ok ? 'OK' : 'Erreur');
  }

  return (
    <div className="bg-[#FAF9F6] pb-48 md:pb-24">
      {bundle.fixture ? (
        <p className="bg-[#111111] px-4 py-2 text-center text-xs font-semibold uppercase tracking-[0.16em] text-white">{t.fixture}</p>
      ) : null}

      <section className="relative min-h-[72vh] overflow-hidden bg-[#111111]">
        {programme.heroVideoUrl ? (
          <CinematicVideo src={programme.heroVideoUrl} poster={programme.coverSrc} />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={gallery[hero]?.src || programme.coverSrc}
            alt={gallery[hero]?.alt || title}
            width={2400}
            height={1600}
            fetchPriority="high"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/75 via-[#111111]/20 to-transparent" />
        <div className="relative mx-auto flex min-h-[72vh] max-w-[1180px] flex-col justify-end px-4 pb-10 pt-28 md:px-8">
          <Link href="/programmes" className="text-sm text-white/80">
            ← {t.back}
          </Link>
          <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/75">
            {programme.developerName || t.developer} · {programme.city}
            {programme.zone ? ` · ${programme.zone}` : ''}
          </p>
          <h1 className="mt-3 max-w-4xl font-display text-4xl font-semibold tracking-tight text-white md:text-6xl">
            {title.split(' ').slice(0, -1).join(' ')} <em className="font-editorial">{title.split(' ').slice(-1)}</em>
          </h1>
        </div>
      </section>

      {gallery.length > 1 ? (
        <div className="mx-auto flex max-w-[1180px] gap-2 overflow-x-auto px-4 py-4 md:px-8">
          {gallery.map((item, index) => (
            <button key={item.src} type="button" onClick={() => setHero(index)} className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-xl border ${hero === index ? 'border-[#111111]' : 'border-[#E7E3DC]'}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.src} alt={item.alt} className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      ) : null}

      <div className="mx-auto max-w-[1180px] px-4 md:px-8">
        <section className="grid grid-cols-2 gap-3 md:grid-cols-5">
          {programme.developerName ? (
            <Fact label={t.developer} value={programme.developerName} href={programme.developerSlug ? `/promoteurs/${programme.developerSlug}` : undefined} />
          ) : null}
          {programme.delivery || bundle.legal.handoverDate ? <Fact label={t.handover} value={bundle.legal.handoverDate || programme.delivery || '—'} /> : null}
          <Fact label={t.status} value={programmeStatusLabel(programme.status, locale)} />
          {programme.priceFrom != null ? <Fact label={t.from} value={`${formatNumber(programme.priceFrom, locale)} ${programme.currency}`} /> : null}
          {psm != null ? (
            <div className="rounded-[24px] border border-[#E7E3DC] bg-white p-5">
              <p className="text-xs text-[#5C5852]">{t.psm}</p>
              <p className="mt-2 text-2xl font-semibold tabular-nums">
                {formatNumber(psm, locale)} {programme.currency}
              </p>
              {zone ? (
                <p className="mt-2 text-xs text-[#5C5852]">
                  {t.vsMedian} {formatNumber(zone.medianPricePerSqm, locale)}
                  {delta != null ? ` · ${formatPercent(delta, locale)}` : ''}
                  {zone.source ? (
                    <span className="ms-2 rounded-full border border-[#E7E3DC] px-2 py-0.5">
                      {t.source} · {zone.source}
                    </span>
                  ) : null}
                </p>
              ) : null}
            </div>
          ) : null}
        </section>

        {description ? <p className="mt-10 max-w-3xl text-base leading-8 text-[#5C5852]">{description}</p> : null}

        {galleryItems.length > 0 || immersive.media.length > 0 ? (
          <section className="mt-12">
            <h2 className="font-display text-3xl font-semibold tracking-tight">{t.gallery}</h2>
            <div className="mt-5">
              <TourGallery locale={locale} media={immersive.media} gallery={galleryItems} />
            </div>
          </section>
        ) : null}

        {immersive.sheets.some((item) => item.image_url) ? (
          <section className="mt-12">
            <h2 className="font-display text-3xl font-semibold tracking-tight">{t.masterplan}</h2>
            <div className="mt-5">
              <MasterplanBoard
                locale={locale}
                sheets={immersive.sheets}
                zones={immersive.zones}
                lots={immersive.lots}
                hotspots={bundle.hotspots}
                onLot={setLot}
                onFilter={(filter) => setFloorFilter(filter.floor ?? null)}
              />
            </div>
          </section>
        ) : null}

        {floorSheet || programme.floorPlans.length > 0 || programme.unitTypes.length > 0 ? (
          <section className="mt-12">
            <h2 className="font-display text-3xl font-semibold tracking-tight">{t.units}</h2>
            <div className="mt-5">
              {floorSheet ? (
                <PlanViewer
                  locale={locale}
                  sheet={floorSheet}
                  orientation={immersive.lots[0]?.balcony_orientation || immersive.lots[0]?.orientation}
                  viewLabel={immersive.lots[0]?.view_label}
                  lat={programme.lat ?? 33.5}
                />
              ) : (
                <UnitTypeExplorer locale={locale} unitTypes={programme.unitTypes} floorPlans={programme.floorPlans} lots={immersive.lots} />
              )}
            </div>
          </section>
        ) : null}

        {immersive.lots.length > 0 ? (
          <section className="mt-12">
            <h2 className="font-display text-3xl font-semibold tracking-tight">{t.grid}</h2>
            <div className="mt-5 rounded-[24px] border border-[#E7E3DC] bg-white p-4">
              <LotAvailabilityGrid locale={locale} slug={programme.slug} lots={immersive.lots} floorFilter={floorFilter} onLot={setLot} />
            </div>
          </section>
        ) : null}

        {amenities.length > 0 ? (
          <section className="mt-12">
            <h2 className="font-display text-3xl font-semibold tracking-tight">{t.amenities}</h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {amenities.map((item) => (
                <li key={item} className="rounded-full border border-[#E7E3DC] bg-white px-3 py-1.5 text-sm">
                  {item}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          {programme.priceFrom != null ? (
            <RichPaymentCalculator locale={locale} plan={programme.paymentPlan} price={programme.priceFrom} currency={programme.currency} country={programme.country} city={programme.city} slug={programme.slug} handover={bundle.legal.handoverDate} />
          ) : null}
          <section className="rounded-[28px] border border-[#E7E3DC] bg-white p-6">
            <h2 className="font-display text-2xl font-semibold tracking-tight">{t.docs}</h2>
            <ul className="mt-4 space-y-2 text-sm">
              {immersive.documents.map((doc) => (
                <li key={doc.id}>{locale === 'ar' ? doc.title_ar : locale === 'en' ? doc.title_en : doc.title_fr}</li>
              ))}
            </ul>
            <form
              className="mt-4 grid gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                void fetch(`/api/offplan-immersive/${programme.slug}/documents`, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    name: String(new FormData(event.currentTarget).get('name') ?? ''),
                    email: String(new FormData(event.currentTarget).get('email') ?? ''),
                    phone: String(new FormData(event.currentTarget).get('phone') ?? ''),
                    locale
                  })
                }).then(async (res) => {
                  if (!res.ok) {
                    setMessage('Erreur');
                    return;
                  }
                  const json = (await res.json()) as { files?: Array<{ url: string }> };
                  json.files?.forEach((file) => window.open(file.url, '_blank', 'noopener,noreferrer'));
                  setMessage('OK');
                });
              }}
            >
              <input name="name" required placeholder={t.name} className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
              <input name="email" required type="email" placeholder={t.email} className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
              <input name="phone" required placeholder={t.phone} className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
              <button type="submit" className="rounded-full bg-[#111111] px-4 py-2 text-sm font-semibold text-white">
                {t.unlock}
              </button>
            </form>
          </section>
        </div>

        <section className="mt-12">
          <h2 className="font-display text-3xl font-semibold tracking-tight">{t.construction}</h2>
          {programme.progressPct != null ? <p className="mt-2 text-2xl font-semibold tabular-nums">{programme.progressPct}%</p> : null}
          <ol className="mt-5 space-y-3">
            {immersive.progress.map((step) => (
              <li key={step.id} className="rounded-[20px] border border-[#E7E3DC] bg-white p-4">
                <div className="flex justify-between gap-3">
                  <p className="font-semibold tabular-nums">{step.progress_pct}%</p>
                  <p className="text-sm text-[#5C5852]">{step.dated_on}</p>
                </div>
                <p className="mt-2 text-sm text-[#5C5852]">{locale === 'ar' ? step.note_ar : locale === 'en' ? step.note_en : step.note_fr}</p>
                {step.photos.length > 0 ? (
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {step.photos.map((src) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img key={src} src={src} alt="" className="h-20 w-full rounded-xl object-cover" />
                    ))}
                  </div>
                ) : null}
              </li>
            ))}
          </ol>
          <dl className="mt-5 grid gap-3 md:grid-cols-2">
            {bundle.legal.escrowAccount ? <Legal label={t.escrow} value={bundle.legal.escrowAccount} /> : null}
            {bundle.legal.reraPermit ? <Legal label={t.rera} value={bundle.legal.reraPermit} /> : null}
            {bundle.legal.titleReference ? <Legal label={t.titleRef} value={bundle.legal.titleReference} /> : null}
            {bundle.legal.buildingPermit ? <Legal label={t.permit} value={bundle.legal.buildingPermit} /> : null}
            {bundle.legal.oqoodRef ? <Legal label="Oqood" value={bundle.legal.oqoodRef} /> : null}
          </dl>
        </section>

        {programme.lat != null && programme.lng != null ? (
          <div className="mt-12">
            <VivreIci
              locale={locale}
              lat={programme.lat}
              lng={programme.lng}
              city={programme.city}
              country={programme.country}
              zone={zone}
              pois={bundle.pois}
              orientation={immersive.lots[0]?.orientation}
            />
          </div>
        ) : null}

        {zone && zone.grossYieldPct > 0 ? (
          <section className="mt-12 rounded-[28px] border border-[#E7E3DC] bg-white p-6">
            <h2 className="font-display text-2xl font-semibold tracking-tight">{t.yield}</h2>
            <p className="mt-3 text-3xl font-semibold tabular-nums">{formatPercent(zone.grossYieldPct, locale)}</p>
            <p className="mt-2 text-sm text-[#5C5852]">
              {zoneNameOf(zone, locale)} · {t.yieldNote}
              {zone.source ? ` · ${zone.source}` : ''}
            </p>
          </section>
        ) : null}

        {bundle.developer ? (
          <section className="mt-12 rounded-[28px] border border-[#E7E3DC] bg-white p-6">
            <h2 className="font-display text-2xl font-semibold tracking-tight">{t.developer}</h2>
            <p className="mt-3 text-lg font-semibold">{bundle.developer.name}</p>
            {bundle.developer.description[locale] ? <p className="mt-2 text-sm leading-6 text-[#5C5852]">{bundle.developer.description[locale]}</p> : null}
            {bundle.developer.trackRecord.length > 0 ? (
              <ul className="mt-4 space-y-2 text-sm">
                {bundle.developer.trackRecord.map((item) => (
                  <li key={item.year}>
                    {item.year} · {item.label[locale]}
                  </li>
                ))}
              </ul>
            ) : null}
            {bundle.developer.slug ? (
              <Link href={`/promoteurs/${bundle.developer.slug}`} className="mt-4 inline-block text-sm font-semibold underline-offset-4 hover:underline">
                {t.allDevelopers}
              </Link>
            ) : null}
          </section>
        ) : null}

        <section className="mt-12">
          <h2 className="font-display text-3xl font-semibold tracking-tight">{t.faq}</h2>
          <div className="mt-4 space-y-3">
            {(bundle.faq.length
              ? bundle.faq
              : [
                  {
                    q_fr: 'Les prix sont-ils contractuels ?',
                    q_en: 'Are prices contractual?',
                    q_ar: 'هل الأسعار تعاقدية؟',
                    a_fr: 'Non. Prix, disponibilités et dates sont indicatifs.',
                    a_en: 'No. Prices, availability and dates are indicative.',
                    a_ar: 'لا. الأسعار والتوفر والتواريخ إرشادية.'
                  }
                ]
            ).map((item) => (
              <details key={item.q_fr} className="rounded-[20px] border border-[#E7E3DC] bg-white p-4">
                <summary className="cursor-pointer font-semibold">{locale === 'ar' ? item.q_ar : locale === 'en' ? item.q_en : item.q_fr}</summary>
                <p className="mt-2 text-sm leading-6 text-[#5C5852]">{locale === 'ar' ? item.a_ar : locale === 'en' ? item.a_en : item.a_fr}</p>
              </details>
            ))}
          </div>
        </section>

        {bundle.similar.length > 0 ? (
          <section className="mt-12">
            <h2 className="font-display text-3xl font-semibold tracking-tight">{t.compare}</h2>
            <div className="mt-5 grid gap-4 md:grid-cols-3">
              {bundle.similar.map((item) => (
                <Link key={item.slug} href={`/programmes/${item.slug}`} className="rounded-[24px] border border-[#E7E3DC] bg-white p-4">
                  <p className="font-semibold">{programmeTitle(item, locale)}</p>
                  <p className="mt-1 text-sm text-[#5C5852]">
                    {item.city}
                    {item.priceFrom != null ? ` · ${formatNumber(item.priceFrom, locale)} ${item.currency}` : ''}
                  </p>
                </Link>
              ))}
            </div>
            <p className="mt-4 text-sm">
              <Link href="/comparer" className="font-semibold underline-offset-4 hover:underline">
                {t.compare}
              </Link>
              {' · '}
              <Link href="/investir" className="underline-offset-4 hover:underline">
                {locale === 'en' ? 'Invest' : locale === 'ar' ? 'استثمار' : 'Investir'}
              </Link>
            </p>
          </section>
        ) : null}

        <section className="mt-12 flex flex-wrap gap-2">
          <button type="button" onClick={() => setReserveOpen(true)} className="rounded-full bg-[#111111] px-5 py-3 text-sm font-semibold text-white">
            {t.reserve}
          </button>
          <button type="button" onClick={() => setVisitOpen(true)} className="rounded-full border border-[#E7E3DC] bg-white px-5 py-3 text-sm font-semibold">
            {t.visit}
          </button>
          <a href={wa} target="_blank" rel="noopener noreferrer" className="rounded-full border border-[#E7E3DC] bg-white px-5 py-3 text-sm font-semibold">
            {t.whatsapp}
          </a>
          <button type="button" onClick={() => setAlertOpen(true)} className="rounded-full border border-[#E7E3DC] bg-white px-5 py-3 text-sm font-semibold">
            {t.alert}
          </button>
        </section>
        {message ? <p className="mt-3 text-sm text-[#5C5852]">{message}</p> : null}
      </div>

      {lot ? (
        <LotSheet
          locale={locale}
          lot={lot}
          onClose={() => setLot(null)}
          onReserve={() => {
            setReserveOpen(true);
            setLot(null);
          }}
        />
      ) : null}

      {reserveOpen || visitOpen || alertOpen ? (
        <LeadModal
          locale={locale}
          title={reserveOpen ? t.reserve : visitOpen ? t.visit : t.alert}
          onClose={() => {
            setReserveOpen(false);
            setVisitOpen(false);
            setAlertOpen(false);
          }}
          onSubmit={(form) => {
            const kind = reserveOpen ? `reservation · ${programme.slug}` : visitOpen ? `visite video · ${programme.slug}` : `alerte · ${programme.slug}`;
            if (alertOpen) {
              void fetch(`/api/offplan-immersive/${programme.slug}/watch`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  name: String(new FormData(form).get('name') ?? ''),
                  email: String(new FormData(form).get('email') ?? ''),
                  phone: String(new FormData(form).get('phone') ?? ''),
                  locale
                })
              }).then((res) => setMessage(res.ok ? 'OK' : 'Erreur'));
            } else if (reserveOpen && immersive.lots[0]) {
              void fetch(`/api/offplan-immersive/${programme.slug}/reserve`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  name: String(new FormData(form).get('name') ?? ''),
                  email: String(new FormData(form).get('email') ?? ''),
                  phone: String(new FormData(form).get('phone') ?? ''),
                  locale,
                  lotId: lot?.id ?? immersive.lots.find((item) => item.status === 'disponible')?.id
                })
              }).then((res) => setMessage(res.ok ? 'OK' : 'Erreur'));
            } else {
              void postLead(kind, form);
            }
            setReserveOpen(false);
            setVisitOpen(false);
            setAlertOpen(false);
          }}
        />
      ) : null}

      <div className="fixed inset-x-0 z-[60] border-t border-[#E7E3DC] bg-white md:hidden" style={{ bottom: 'calc(5.35rem + env(safe-area-inset-bottom))' }}>
        <div className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-2 px-3 py-2 pe-14">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{title}</p>
            {programme.priceFrom != null ? (
              <p className="truncate text-xs tabular-nums text-[#5C5852]">
                {formatNumber(programme.priceFrom, locale)} {programme.currency}
              </p>
            ) : null}
          </div>
          <button type="button" onClick={() => setReserveOpen(true)} className="min-h-11 shrink-0 rounded-full bg-[#111111] px-3 py-2 text-xs font-semibold text-white">
            {t.reserve}
          </button>
          <a href={wa} className="grid min-h-11 min-w-11 shrink-0 place-items-center rounded-full border border-[#E7E3DC] text-xs font-semibold">
            WA
          </a>
        </div>
      </div>
    </div>
  );
}

function Fact({ label, value, href }: { label: string; value: string; href?: string }) {
  const inner = (
    <>
      <p className="text-xs text-[#5C5852]">{label}</p>
      <p className="mt-2 text-lg font-semibold">{value}</p>
    </>
  );
  if (href) {
    return (
      <Link href={href} className="rounded-[24px] border border-[#E7E3DC] bg-white p-5">
        {inner}
      </Link>
    );
  }
  return <div className="rounded-[24px] border border-[#E7E3DC] bg-white p-5">{inner}</div>;
}

function Legal({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-[#E7E3DC] bg-white px-4 py-3">
      <dt className="text-xs text-[#5C5852]">{label}</dt>
      <dd className="mt-1 text-sm font-semibold">{value}</dd>
    </div>
  );
}

function LeadModal({
  locale,
  title,
  onClose,
  onSubmit
}: {
  locale: ProgrammeLocale;
  title: string;
  onClose: () => void;
  onSubmit: (form: HTMLFormElement) => void;
}) {
  const t = catalogueCopy(locale);
  return (
    <div className="fixed inset-0 z-[70] grid place-items-end bg-[#111111]/40 p-3 md:place-items-center">
      <form
        className="w-full max-w-lg rounded-[28px] border border-[#E7E3DC] bg-[#FAF9F6] p-5"
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit(event.currentTarget);
        }}
      >
        <h3 className="font-display text-2xl tracking-tight">{title}</h3>
        <div className="mt-4 grid gap-3">
          <input name="name" required placeholder={t.name} className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
          <input name="email" required type="email" placeholder={t.email} className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
          <input name="phone" required placeholder={t.phone} className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
        </div>
        <div className="mt-4 flex gap-2">
          <button type="button" onClick={onClose} className="rounded-full border border-[#E7E3DC] px-4 py-2 text-sm">
            {t.close}
          </button>
          <button type="submit" className="rounded-full bg-[#111111] px-4 py-2 text-sm font-semibold text-white">
            {t.send}
          </button>
        </div>
      </form>
    </div>
  );
}
