import { Link } from '@/i18n/navigation';
import type { ZoneMedian } from '@/lib/data';
import { zoneNameOf, zonePathOf } from '@/lib/market/zone-label';
import { formatNumber, formatPercent } from '@/lib/currency';
import { moroccoReceipt } from '@/lib/arguments/receipt';

const COPY = {
  fr: {
    median: 'Médiane',
    trend: 'Variation annuelle',
    cost: 'Coût réel indicatif pour 120 m²',
    alert: 'Créer une alerte',
    zone: 'Ouvrir la zone'
  },
  en: {
    median: 'Median',
    trend: 'Annual change',
    cost: 'Indicative true cost for 120 m²',
    alert: 'Create an alert',
    zone: 'Open the zone'
  },
  ar: {
    median: 'الوسيط',
    trend: 'التغير السنوي',
    cost: 'الكلفة الحقيقية الإرشادية لـ 120 م²',
    alert: 'إنشاء تنبيه',
    zone: 'فتح المنطقة'
  }
} as const;

export function SellingEmptyState({
  locale,
  title,
  zone,
  alertHref = '/collection'
}: {
  locale: 'fr' | 'en' | 'ar';
  title: string;
  zone?: ZoneMedian;
  alertHref?: string;
}) {
  const t = COPY[locale];
  const price = zone && zone.country === 'MA' ? Math.round(zone.medianPricePerSqm * 120) : 0;
  const receipt = price > 0 ? moroccoReceipt(price) : null;

  return (
    <div className="rounded-[28px] border border-[#E7E3DC] bg-white p-6 md:p-8">
      <h2 className="font-display text-3xl font-semibold tracking-tight">{title}</h2>
      {zone ? (
        <div className="mt-6 grid gap-3 md:grid-cols-3">
          <div className="rounded-[24px] bg-[#FAF9F6] p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5C5852]">{t.median}</p>
            <p className="mt-2 font-display text-3xl font-semibold tabular-nums">
              {formatNumber(Math.round(zone.medianPricePerSqm), locale)} <span className="text-base text-[#5C5852]">{zone.currency}/m²</span>
            </p>
            <p className="mt-1 text-sm">{zoneNameOf(zone, locale)}</p>
          </div>
          <div className="rounded-[24px] bg-[#FAF9F6] p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5C5852]">{t.trend}</p>
            <p className="mt-2 font-display text-3xl font-semibold tabular-nums">{formatPercent(zone.yoyDeltaPct, locale)}</p>
          </div>
          <div className="rounded-[24px] bg-[#FAF9F6] p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5C5852]">{t.cost}</p>
            <p className="mt-2 font-display text-3xl font-semibold tabular-nums">
              {receipt ? `${formatNumber(receipt.total, locale)} MAD` : '—'}
            </p>
          </div>
        </div>
      ) : null}
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href={alertHref} prefetch={false} className="btn-primary">
          {t.alert}
        </Link>
        {zone ? (
          <Link href={zonePathOf(zone)} prefetch={false} className="inline-flex min-h-11 items-center rounded-full border border-[#E7E3DC] px-5 text-sm font-semibold">
            {t.zone}
          </Link>
        ) : null}
      </div>
    </div>
  );
}
