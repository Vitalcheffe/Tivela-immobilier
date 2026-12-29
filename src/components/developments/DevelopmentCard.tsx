import Image from 'next/image';
import Link from 'next/link';
import {
  availableUnits,
  loc,
  medianDeltaPct,
  nativeCurrency,
  pricePerSqm,
  type Development,
  type DevLocale
} from '@/data/developments';
import { formatNumber } from '@/lib/currency';
import { HUB_COPY, planLabel } from '@/components/developments/copy';

export function DevelopmentCard({ locale, development }: { locale: DevLocale; development: Development }) {
  const t = HUB_COPY[locale];
  const name = loc(locale, development.name);
  const cover = development.gallery[0];
  const currency = nativeCurrency(development.market);
  const psm = pricePerSqm(development);
  const delta = medianDeltaPct(development);
  const deltaLabel = `${delta >= 0 ? '+' : ''}${delta.toFixed(1)} %`;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-card border border-line bg-white shadow-card">
      <Link href={`/${locale}/programmes/${development.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-surface">
        <Image
          src={cover.src}
          alt={loc(locale, cover.alt)}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover transition duration-500 group-hover:scale-[1.03]"
        />
        <span className="absolute start-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-ink">
          {development.delivery}
        </span>
        <span className="absolute end-3 top-3 rounded-full bg-yield-soft px-2.5 py-1 text-[11px] font-semibold tabular-nums text-yield">
          {development.projectedNetYield.toFixed(1)} %
        </span>
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
          {loc(locale, development.neighborhood)}
        </p>
        <h2 className="mt-2 text-xl font-semibold tracking-tight">
          <Link href={`/${locale}/programmes/${development.slug}`} className="hover:text-ink/80">
            {name}
          </Link>
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">{loc(locale, development.tagline)}</p>
        <p className="mt-4 text-lg font-semibold tabular-nums" dir="ltr">
          {t.from} {formatNumber(development.startingPriceMad, locale)} MAD
          <span className="ms-2 text-sm font-medium text-muted">
            · {formatNumber(development.startingPriceAed, locale)} AED
          </span>
        </p>
        <dl className="mt-4 grid min-w-0 grid-cols-2 gap-3 text-sm">
          <div>
            <dt className="text-xs text-muted">{t.psm}</dt>
            <dd className="mt-0.5 font-semibold tabular-nums" dir="ltr">
              {formatNumber(psm, locale)} {currency}/m²
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted">{t.vsMedian}</dt>
            <dd className={`mt-0.5 font-semibold tabular-nums ${delta > 8 ? 'text-gold' : 'text-yield'}`} dir="ltr">
              {deltaLabel}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted">{t.payment}</dt>
            <dd className="mt-0.5 font-semibold">{planLabel(locale, development.paymentPlan)}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">{t.units}</dt>
            <dd className="mt-0.5 font-semibold tabular-nums">{availableUnits(development)}</dd>
          </div>
        </dl>
        {development.goldenVisaEligible ? (
          <p className="mt-4 inline-flex w-fit rounded-full border border-line px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-gold">
            Golden Visa
          </p>
        ) : null}
        <Link href={`/${locale}/programmes/${development.slug}`} className="btn-secondary mt-5 w-full">
          {t.open}
        </Link>
      </div>
    </article>
  );
}
