'use client';

import { Link } from '@/i18n/navigation';
import { formatNumber, formatPercent } from '@/lib/currency';
import { SITE } from '@/lib/constants';
import { lotStatusLabel } from '@/features/offplan-immersive/status';
import type { ProgrammeLot } from '@/features/offplan-immersive/types';
import { programmeTitle, type ProgrammeLocale } from '@/lib/programmes';
import type { CatalogueProgrammeBundle } from './types';
import { catalogueCopy } from './copy';
import { lotPricePerSqm, vsMedianPct } from './lot-grid';
import { RichPaymentCalculator } from './RichPaymentCalculator';
import { PlanViewer } from './PlanViewer';

export function LotExperience({
  locale,
  bundle,
  lot
}: {
  locale: ProgrammeLocale;
  bundle: CatalogueProgrammeBundle;
  lot: ProgrammeLot;
}) {
  const t = catalogueCopy(locale);
  const title = programmeTitle(bundle.programme, locale);
  const psm = lotPricePerSqm(lot);
  const delta = vsMedianPct(psm, bundle.zone?.medianPricePerSqm ?? null);
  const wa = SITE.whatsappPhone
    ? `https://wa.me/${SITE.whatsappPhone}?text=${encodeURIComponent(`${title} · ${lot.code}`)}`
    : `https://wa.me/?text=${encodeURIComponent(`${title} · ${lot.code}`)}`;

  return (
    <div className="bg-[#FAF9F6] pb-48 md:pb-24">
      {bundle.fixture ? (
        <p className="bg-[#111111] px-4 py-2 text-center text-xs font-semibold uppercase tracking-[0.16em] text-white">{t.fixture}</p>
      ) : null}
      <div className="mx-auto max-w-[1180px] px-4 py-10 md:px-8">
        <Link href={`/programmes/${bundle.programme.slug}`} className="text-sm text-[#5C5852]">
          ← {title}
        </Link>
        <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">{t.lot}</p>
        <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight md:text-5xl">{lot.code}</h1>
        <p className="mt-2 text-sm text-[#5C5852]">{lotStatusLabel(lot.status, locale)}</p>

        <dl className="mt-8 grid gap-3 md:grid-cols-4">
          <Fact label={t.size} value={lot.surface != null ? `${lot.surface} m²` : '—'} />
          <Fact label={t.from} value={lot.price != null ? `${formatNumber(lot.price, locale)} ${lot.currency ?? bundle.programme.currency}` : '—'} />
          <Fact label={t.orientation} value={lot.orientation || '—'} />
          <Fact label={t.view} value={lot.view_label || '—'} />
          <Fact label={t.floor} value={lot.floor_label || '—'} />
          <Fact label={t.stack} value={lot.stack || '—'} />
          <Fact label={t.beds} value={lot.bedrooms != null ? String(lot.bedrooms) : '—'} />
          {psm != null ? (
            <div className="rounded-[24px] border border-[#E7E3DC] bg-white p-5">
              <p className="text-xs text-[#5C5852]">{t.psm}</p>
              <p className="mt-2 text-lg font-semibold tabular-nums">
                {formatNumber(psm, locale)} {lot.currency ?? bundle.programme.currency}
              </p>
              {bundle.zone ? (
                <p className="mt-2 text-xs text-[#5C5852]">
                  {t.vsMedian} {formatNumber(bundle.zone.medianPricePerSqm, locale)}
                  {delta != null ? ` · ${formatPercent(delta, locale)}` : ''}
                  {bundle.zone.source ? ` · ${bundle.zone.source}` : ''}
                </p>
              ) : null}
            </div>
          ) : null}
        </dl>

        {lot.plan_image_url ? (
          <div className="mt-10">
            <PlanViewer
              locale={locale}
              sheet={{
                id: lot.id,
                project_id: lot.project_id,
                kind: 'floor',
                floor_label: lot.floor_label,
                image_url: lot.plan_image_url,
                image_width: null,
                image_height: null,
                label_fr: lot.code,
                label_en: lot.code,
                label_ar: lot.code,
                sort_order: 0,
                source: 'lot'
              }}
              orientation={lot.balcony_orientation || lot.orientation}
              viewLabel={lot.view_label}
              lat={bundle.programme.lat ?? 33.5}
            />
          </div>
        ) : null}

        {lot.price != null ? (
          <div className="mt-10">
            <RichPaymentCalculator
              locale={locale}
              plan={bundle.programme.paymentPlan}
              price={lot.price}
              currency={(lot.currency as 'MAD' | 'AED' | 'EUR' | 'USD') || bundle.programme.currency}
              country={bundle.programme.country}
              city={bundle.programme.city}
              slug={bundle.programme.slug}
              handover={bundle.legal.handoverDate}
            />
          </div>
        ) : null}

        <div className="mt-10 flex flex-wrap gap-2">
          <a href={wa} className="rounded-full bg-[#111111] px-5 py-3 text-sm font-semibold text-white">
            {t.whatsapp}
          </a>
          <Link href={`/programmes/${bundle.programme.slug}`} className="rounded-full border border-[#E7E3DC] bg-white px-5 py-3 text-sm font-semibold">
            {t.reserve}
          </Link>
        </div>
      </div>
      <div className="fixed inset-x-0 z-[60] border-t border-[#E7E3DC] bg-white md:hidden" style={{ bottom: 'calc(5.35rem + env(safe-area-inset-bottom))' }}>
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-3 py-2 pe-14">
          <p className="min-w-0 truncate text-sm font-semibold">
            {lot.code}
            {lot.price != null ? ` · ${formatNumber(lot.price, locale)}` : ''}
          </p>
          <a href={wa} className="min-h-11 shrink-0 rounded-full bg-[#111111] px-3 py-2 text-xs font-semibold text-white">
            {t.whatsapp}
          </a>
        </div>
      </div>
    </div>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[24px] border border-[#E7E3DC] bg-white p-5">
      <p className="text-xs text-[#5C5852]">{label}</p>
      <p className="mt-2 text-lg font-semibold">{value}</p>
    </div>
  );
}
