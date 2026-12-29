import Image from 'next/image';
import Link from 'next/link';
import {
  availableUnits,
  loc,
  medianDeltaPct,
  nativeCurrency,
  pricePerSqm,
  totalUnits,
  type Development,
  type DevLocale
} from '@/data/developments';
import { formatNumber } from '@/lib/currency';
import { BrochureLeadForm } from '@/components/developments/BrochureLeadForm';
import { PaymentPlanCalculator } from '@/components/developments/PaymentPlanCalculator';
import { DETAIL_COPY, planLabel } from '@/components/developments/copy';
import { SampleBanner } from '@/components/ui/SampleBanner';

export function DevelopmentDetail({ locale, development }: { locale: DevLocale; development: Development }) {
  const t = DETAIL_COPY[locale];
  const currency = nativeCurrency(development.market);
  const psm = pricePerSqm(development);
  const delta = medianDeltaPct(development);
  const cover = development.gallery[0];

  return (
    <>
      <SampleBanner show label={t.demo} />
      <div className="border-b border-line bg-surface">
        <div className="mx-auto max-w-site px-4 py-8 md:px-6 md:py-12">
          <Link href={`/${locale}/programmes`} className="text-sm text-muted hover:text-ink">
            ← {t.back}
          </Link>
          <p className="eyebrow mt-5">{loc(locale, development.neighborhood)}</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight md:text-5xl">
            {loc(locale, development.name)}
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted">{loc(locale, development.tagline)}</p>
        </div>
      </div>

      <div className="mx-auto max-w-site overflow-x-clip px-4 py-8 md:px-6 md:py-12">
        <div className="grid gap-3 md:grid-cols-4">
          <div className="relative aspect-[16/10] overflow-hidden rounded-card md:col-span-2 md:row-span-2 md:aspect-auto md:min-h-[420px]">
            <Image src={cover.src} alt={loc(locale, cover.alt)} fill priority sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
          </div>
          {development.gallery.slice(1, 4).map((image) => (
            <div key={image.src} className="relative aspect-[4/3] overflow-hidden rounded-card">
              <Image src={image.src} alt={loc(locale, image.alt)} fill sizes="(max-width: 768px) 100vw, 25vw" className="object-cover" />
            </div>
          ))}
        </div>

        <section className="mt-10">
          <h2 className="text-2xl font-semibold tracking-tight">{t.metrics}</h2>
          <dl className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Metric label={t.from} value={`${formatNumber(development.startingPriceMad, locale)} MAD`} />
            <Metric label={`${t.from} AED`} value={`${formatNumber(development.startingPriceAed, locale)} AED`} />
            <Metric label={t.delivery} value={development.delivery} />
            <Metric label={t.yield} value={`${development.projectedNetYield.toFixed(1)} %`} />
            <Metric label={t.plan} value={planLabel(locale, development.paymentPlan)} />
            <Metric
              label={t.surface}
              value={`${formatNumber(development.surfaceMin, locale)}–${formatNumber(development.surfaceMax, locale)} m²`}
            />
            <Metric label={t.developer} value={development.developer} />
            <Metric label={t.visa} value={development.goldenVisaEligible ? t.visaYes : t.visaNo} />
            <Metric label={t.psm} value={`${formatNumber(psm, locale)} ${currency}/m²`} />
            <Metric
              label={t.median}
              value={`${formatNumber(development.neighborhoodMedianPerSqm, locale)} ${currency}/m²`}
            />
            <Metric label="Δ" value={`${delta >= 0 ? '+' : ''}${delta.toFixed(1)} %`} />
            <Metric
              label={t.availability}
              value={`${availableUnits(development)} / ${totalUnits(development)}`}
            />
          </dl>
        </section>

        <section className="mt-10 grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="min-w-0">
            <p className="text-sm leading-relaxed text-muted md:text-base">{loc(locale, development.description)}</p>
            <h2 className="mt-8 text-xl font-semibold tracking-tight">{t.amenities}</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {development.amenities.map((item) => (
                <li key={item.fr} className="rounded-full border border-line px-3 py-1 text-sm">
                  {loc(locale, item)}
                </li>
              ))}
            </ul>

            <h2 className="mt-8 text-xl font-semibold tracking-tight">{t.availability}</h2>
            <ul className="mt-3 space-y-3 md:hidden">
              {development.units.map((unit) => (
                <li key={unit.id} className="rounded-card border border-line p-4">
                  <p className="font-medium">{loc(locale, unit.label)}</p>
                  <dl className="mt-3 grid grid-cols-3 gap-2 text-sm">
                    <div>
                      <dt className="text-xs text-muted">{t.surface}</dt>
                      <dd className="mt-0.5 tabular-nums" dir="ltr">
                        {unit.surfaceMin}–{unit.surfaceMax} m²
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted">{t.stock}</dt>
                      <dd className="mt-0.5 tabular-nums" dir="ltr">
                        {unit.available} / {unit.total}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted">{t.from}</dt>
                      <dd className="mt-0.5 whitespace-nowrap text-[13px] tabular-nums" dir="ltr">
                        {formatNumber(unit.fromPriceMad, locale)} MAD
                      </dd>
                    </div>
                  </dl>
                </li>
              ))}
            </ul>
            <div className="mt-3 hidden overflow-x-auto rounded-card border border-line md:block">
              <table className="min-w-full text-sm">
                <thead className="bg-surface text-start text-xs uppercase tracking-[0.12em] text-muted">
                  <tr>
                    <th className="px-4 py-3 font-semibold">{t.type}</th>
                    <th className="px-4 py-3 font-semibold">{t.surface}</th>
                    <th className="px-4 py-3 font-semibold">{t.stock}</th>
                    <th className="px-4 py-3 font-semibold">{t.from}</th>
                  </tr>
                </thead>
                <tbody>
                  {development.units.map((unit) => (
                    <tr key={unit.id} className="border-t border-line">
                      <td className="px-4 py-3 font-medium">{loc(locale, unit.label)}</td>
                      <td className="px-4 py-3 tabular-nums" dir="ltr">
                        {unit.surfaceMin}–{unit.surfaceMax} m²
                      </td>
                      <td className="px-4 py-3 tabular-nums" dir="ltr">
                        {unit.available} / {unit.total}
                      </td>
                      <td className="px-4 py-3 tabular-nums" dir="ltr">
                        {formatNumber(unit.fromPriceMad, locale)} MAD
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="min-w-0">
            <BrochureLeadForm locale={locale} development={development} />
          </div>
        </section>

        <div className="mt-10 min-w-0">
          <PaymentPlanCalculator locale={locale} development={development} />
        </div>
      </div>
    </>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-card border border-line bg-white px-4 py-4">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-1 text-lg font-semibold tabular-nums tracking-tight" dir="ltr">
        {value}
      </dd>
    </div>
  );
}
