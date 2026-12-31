import { Link } from '@/i18n/navigation';
import { formatNumber } from '@/lib/currency';
import type { MarketZone } from '@/lib/types';
import { cityMedian } from '@/lib/seo-hubs';
import { zoneNameOf, zonePathOf, toZoneMedian } from '@/lib/data';

export function HubPage({
  locale,
  eyebrow,
  title,
  lead,
  zones,
  faqs,
  links
}: {
  locale: 'fr' | 'en' | 'ar';
  eyebrow: string;
  title: string;
  lead: string;
  zones: MarketZone[];
  faqs: { q: string; a: string }[];
  links: { href: string; label: string }[];
}) {
  const stats = cityMedian(zones);
  return (
    <main className="mx-auto max-w-[1080px] px-4 py-10 md:px-6">
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#736E66]">{eyebrow}</p>
      <h1 className="mt-3 font-display text-4xl tracking-tight md:text-5xl">{title}</h1>
      <p className="mt-4 max-w-3xl text-sm leading-7 text-[#5C5852] md:text-base">{lead}</p>
      {stats ? (
        <dl className="mt-8 grid gap-3 md:grid-cols-3">
          <div className="rounded-[24px] border border-[#E7E3DC] bg-white p-4">
            <dt className="text-xs text-[#736E66]">{locale === 'en' ? 'Median price / m²' : locale === 'ar' ? 'وسيط السعر / م²' : 'Prix médian / m²'}</dt>
            <dd className="mt-2 text-2xl tabular-nums">{formatNumber(stats.price, locale)} {stats.currency}</dd>
          </div>
          <div className="rounded-[24px] border border-[#E7E3DC] bg-white p-4">
            <dt className="text-xs text-[#736E66]">{locale === 'en' ? 'Gross yield' : locale === 'ar' ? 'العائد الإجمالي' : 'Rendement brut'}</dt>
            <dd className="mt-2 text-2xl tabular-nums">{stats.yieldPct == null ? '—' : `${stats.yieldPct} %`}</dd>
          </div>
          <div className="rounded-[24px] border border-[#E7E3DC] bg-white p-4">
            <dt className="text-xs text-[#736E66]">{locale === 'en' ? 'Published zones' : locale === 'ar' ? 'المناطق المنشورة' : 'Zones publiées'}</dt>
            <dd className="mt-2 text-2xl tabular-nums">{zones.length}</dd>
          </div>
        </dl>
      ) : null}
      <p className="mt-3 text-xs text-[#736E66]">
        {locale === 'en'
          ? 'Indicative medians from published Tivela zones. Not a contractual valuation.'
          : locale === 'ar'
            ? 'متوسطات إرشادية من مناطق تيڤيلا المنشورة. ليست تقييماً تعاقدياً.'
            : 'Médianes indicatives des zones Tivela publiées. Ce n’est pas une expertise contractuelle.'}
        {stats?.sample ? ` · n=${stats.sample}` : ''}
      </p>
      <ul className="mt-8 grid gap-3 md:grid-cols-2">
        {zones.map((zone) => (
          <li key={zone.slug}>
            <Link href={zonePathOf(zone)} className="block rounded-[20px] border border-[#E7E3DC] bg-white px-4 py-3">
              <span className="font-semibold">{zoneNameOf(toZoneMedian(zone), locale)}</span>
              <span className="mt-1 block text-xs text-[#736E66]">
                {formatNumber(Math.round(zone.median_price_per_sqm), locale)} {zone.currency}/m²
                {zone.gross_yield_pct != null ? ` · ${zone.gross_yield_pct} %` : ''}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <nav className="mt-8 flex flex-wrap gap-2">
        {links.map((link) => (
          <Link key={link.href} href={link.href} className="inline-flex min-h-11 items-center rounded-full border border-[#E7E3DC] px-4 text-xs font-semibold">
            {link.label}
          </Link>
        ))}
      </nav>
      <section className="mt-10">
        <h2 className="font-display text-2xl">{locale === 'en' ? 'Questions' : locale === 'ar' ? 'أسئلة' : 'Questions'}</h2>
        <dl className="mt-4 space-y-4">
          {faqs.map((faq) => (
            <div key={faq.q}>
              <dt className="font-semibold">{faq.q}</dt>
              <dd className="mt-1 text-sm leading-6 text-[#5C5852]">{faq.a}</dd>
            </div>
          ))}
        </dl>
      </section>
    </main>
  );
}
