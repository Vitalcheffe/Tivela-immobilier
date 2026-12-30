'use client';

import { useMemo } from 'react';
import { useLocale } from 'next-intl';
import { Link } from '@/i18n/navigation';
import type { ZoneMedian } from '@/lib/data';
import { zoneNameOf, zonePathOf } from '@/lib/data';
import { useMarket } from '@/components/providers/MarketProvider';
import { formatNumber } from '@/lib/currency';
import { FadeRise } from '@/components/motion/FadeRise';

const COPY = {
  fr: {
    eyebrow: 'Deux marchés, sans carte du monde',
    title: 'Le corridor se lit',
    accent: 'côte à côte',
    lead: 'Maroc et Émirats Arabes Unis restent deux lectures distinctes : devise, frais, ticket et liquidité. Choisissez un hub, comparez les médianes, puis ouvrez la zone.',
    ma: 'Maroc',
    ae: 'Émirats Arabes Unis',
    zones: 'zones',
    cities: 'villes suivies',
    open: 'Ouvrir le guide',
    indicative: 'Médianes indicatives, non contractuelles.'
  },
  en: {
    eyebrow: 'Two markets, no world map',
    title: 'The corridor reads',
    accent: 'side by side',
    lead: 'Morocco and the United Arab Emirates stay two distinct readings: currency, fees, ticket and liquidity. Pick a hub, compare medians, then open the zone.',
    ma: 'Morocco',
    ae: 'United Arab Emirates',
    zones: 'zones',
    cities: 'tracked cities',
    open: 'Open the guide',
    indicative: 'Indicative medians, not contractual.'
  },
  ar: {
    eyebrow: 'سوقان بلا خريطة عالم',
    title: 'يُقرأ الممر',
    accent: 'جنباً إلى جنب',
    lead: 'المغرب والإمارات قراءتان مختلفتان: العملة والرسوم والتذكرة والسيولة. اختر مركزاً وقارن المتوسطات ثم افتح المنطقة.',
    ma: 'المغرب',
    ae: 'الإمارات العربية المتحدة',
    zones: 'مناطق',
    cities: 'مدن متابَعة',
    open: 'افتح الدليل',
    indicative: 'متوسطات إرشادية غير تعاقدية.'
  }
};

function medianOf(zones: ZoneMedian[]): number | null {
  if (zones.length === 0) return null;
  const values = [...zones.map((z) => z.medianPricePerSqm)].sort((a, b) => a - b);
  return values[Math.floor(values.length / 2)] ?? null;
}

export function CorridorCompare({ zones }: { zones: ZoneMedian[] }) {
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  const { market, setMarket } = useMarket();
  const t = COPY[locale];
  const ma = useMemo(() => zones.filter((z) => z.country === 'MA'), [zones]);
  const ae = useMemo(() => zones.filter((z) => z.country === 'AE'), [zones]);

  const cards = [
    { hub: 'MA' as const, title: t.ma, list: ma, photo: '/media/brand/tivela-morocco-still.jpg', currency: 'MAD' },
    { hub: 'AE' as const, title: t.ae, list: ae, photo: '/media/brand/tivela-uae-still.jpg', currency: 'AED' }
  ];

  return (
    <section className="mx-auto max-w-[1180px] px-4 py-16 md:px-8 md:py-20">
      <FadeRise>
        <span className="pill-sky">{t.eyebrow}</span>
        <h2 className="mt-4 font-display text-4xl font-semibold tracking-tight md:text-5xl">
          {t.title} <em className="font-editorial">{t.accent}</em>
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted">{t.lead}</p>
      </FadeRise>

      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        {cards.map((card) => {
          const on = market === card.hub;
          const mid = medianOf(card.list);
          const cities = new Set(card.list.map((z) => z.city)).size;
          const picks = card.list.slice(0, 3);
          return (
            <article
              key={card.hub}
              className={`overflow-hidden rounded-[32px] bg-white shadow-card transition ${on || market === 'compare' ? 'ring-2 ring-cobalt/40' : ''}`}
            >
              <button type="button" onClick={() => setMarket(card.hub)} className="relative block h-48 w-full text-start">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={card.photo}
                  alt={locale === 'en' ? `Illustrative ${card.title} brand visual, not a listing` : locale === 'ar' ? `صورة توضيحية لعلامة ${card.title} وليست إعلاناً` : `Visuel de marque illustratif ${card.title}, pas une annonce`}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                  <p className="text-2xl font-semibold">{card.title}</p>
                  <p className="text-sm text-white/80">
                    {card.list.length} {t.zones} · {cities} {t.cities}
                  </p>
                </div>
              </button>
              <div className="p-5">
                {mid ? (
                  <p className="text-3xl font-semibold tabular-nums" dir="ltr">
                    {formatNumber(mid, locale)}{' '}
                    <span className="text-sm font-medium text-muted">{card.currency}/m²</span>
                  </p>
                ) : (
                  <p className="text-sm text-muted">{t.indicative}</p>
                )}
                <ul className="mt-4 space-y-2">
                  {picks.map((zone) => (
                    <li key={zone.slug}>
                      <Link href={zonePathOf(zone)} className="flex items-center justify-between rounded-2xl bg-canvas px-3 py-2 text-sm hover:bg-white">
                        <span>{zoneNameOf(zone, locale)}</span>
                        <span className="tabular-nums text-muted" dir="ltr">
                          {formatNumber(zone.medianPricePerSqm, locale)} {zone.currency}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link href="/marche" className="mt-4 inline-flex text-sm font-semibold text-cobalt">
                  {t.open} ↗
                </Link>
              </div>
            </article>
          );
        })}
      </div>
      <p className="mt-4 text-xs text-muted">{t.indicative}</p>
    </section>
  );
}
