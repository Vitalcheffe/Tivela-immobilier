import { formatNumber } from '@/lib/currency';
import type { PublicIntelRow } from '@/lib/market-intel/public';

export function PublicIntelStats({
  locale,
  rows
}: {
  locale: 'fr' | 'en' | 'ar';
  rows: PublicIntelRow[];
}) {
  if (!rows.length) return null;
  const title = locale === 'en' ? 'Price per m² — Tivela estimate' : locale === 'ar' ? 'السعر للمتر — تقدير Tivela' : 'Prix au m² — estimation Tivela';
  const note =
    locale === 'en'
      ? 'Indicative aggregates. Source: Tivela estimate. Not a contractual valuation.'
      : locale === 'ar'
        ? 'مجاميع استرشادية. المصدر: تقدير Tivela. ليست تقييماً تعاقدياً.'
        : 'Agrégats indicatifs. Source : estimation Tivela. Ce n’est pas une expertise contractuelle.';

  const estimateLabel = locale === 'en' ? 'Tivela estimate' : locale === 'ar' ? 'تقدير Tivela' : 'estimation Tivela';

  return (
    <section className="mx-auto max-w-[1180px] px-4 py-10 md:px-8">
      <h2 className="font-display text-2xl font-bold">{title}</h2>
      <p className="mt-2 text-sm text-muted">{note}</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {rows.slice(0, 12).map((row) => (
          <div key={`${row.city}-${row.zone}-${row.property_type}-${row.period}`} className="rounded-[24px] border border-[#E7E3DC] bg-white p-5">
            <p className="text-xs uppercase tracking-[0.14em] text-muted">{row.city}</p>
            <p className="mt-2 text-xl font-bold tabular-nums">
              {row.price_per_sqm_median != null ? formatNumber(Math.round(row.price_per_sqm_median), locale) : '—'}{' '}
              <span className="text-xs font-medium text-muted">{row.currency}/m²</span>
            </p>
            <p className="mt-2 text-xs text-muted">
              {row.listing_volume != null ? `${row.listing_volume} · ` : ''}
              {estimateLabel} · {row.period}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
