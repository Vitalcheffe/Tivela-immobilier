'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from '@/i18n/navigation';
import type { ZoneMedian } from '@/lib/data';
import { formatNumber } from '@/lib/currency';
import { zoneNameOf, zonePathOf } from '@/lib/market/zone-label';

const AtlasFallback = dynamic(() => import('@/components/map/AtlasFallback').then((mod) => mod.AtlasFallback), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-[#d9e3ea]" aria-hidden />
});

/* ------------------------------------------------------------------ */
/* Carte des zones publiées : Maroc ou Émirats, chaque quartier posé    */
/* avec sa médiane. La carte ne bouge que si le visiteur la touche ;    */
/* elle ne se monte qu'à l'approche de l'écran (pas de poids au LCP).    */
/* ------------------------------------------------------------------ */

const COPY = {
  fr: { title: 'Les quartiers, sur la carte.', lead: 'Chaque point est une médiane publiée avec sa source.', morocco: 'Maroc', emirates: 'Émirats', empty: 'Aucune médiane publiée pour ce marché pour le moment.', more: 'Explorer en 3D, filtrer' },
  en: { title: 'Neighbourhoods, on the map.', lead: 'Every point is a published median with its source.', morocco: 'Morocco', emirates: 'Emirates', empty: 'No published median for this market yet.', more: 'Explore in 3D, filter' },
  ar: { title: 'الأحياء على الخريطة.', lead: 'كل نقطة وسيط منشور مع مصدره.', morocco: 'المغرب', emirates: 'الإمارات', empty: 'لا وسيط منشور لهذا السوق بعد.', more: 'استكشف بثلاثة أبعاد وصفِّ' }
} as const;

export function HomeZoneMap({ locale, zones }: { locale: 'fr' | 'en' | 'ar'; zones: ZoneMedian[] }) {
  const t = COPY[locale];
  const router = useRouter();
  const ref = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [market, setMarket] = useState<'MA' | 'AE'>('MA');
  const shown = useMemo(() => zones.filter((zone) => zone.country === market), [zones, market]);
  const labels = useMemo(() => Object.fromEntries(shown.map((zone) => [zone.slug, `${formatNumber(zone.medianPricePerSqm, locale)} ${zone.currency}`])), [shown, locale]);
  const names = useMemo(() => Object.fromEntries(shown.map((zone) => [zone.slug, zoneNameOf(zone, locale)])), [shown, locale]);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setMounted(true);
          observer.disconnect();
        }
      },
      { rootMargin: '400px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="border-y border-[#E7E3DC] bg-white">
      <div className="mx-auto max-w-[1180px] px-4 py-14 md:px-8 md:py-24">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="font-display text-[1.9rem] font-semibold leading-tight tracking-tight md:text-4xl">{t.title}</h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-[#5C5852] md:text-base">{t.lead}</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex rounded-full border border-[#E7E3DC] bg-[#FAF9F6] p-1" role="group" aria-label={t.title}>
              {(['MA', 'AE'] as const).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setMarket(key)}
                  aria-pressed={market === key}
                  className={`min-h-11 rounded-full px-4 text-sm font-semibold transition-colors ${market === key ? 'bg-[#111111] text-white' : 'text-[#5C5852]'}`}
                >
                  {key === 'MA' ? t.morocco : t.emirates}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div ref={ref} className="relative mt-6 h-[400px] overflow-hidden rounded-[28px] border border-[#E7E3DC] bg-[#d9e3ea] md:h-[460px]">
          {mounted && shown.length > 0 ? (
            <AtlasFallback market={market} zones={shown} locale={locale} selectedId="" labels={labels} names={names} onSelect={(slug) => {
              const zone = zones.find((item) => item.slug === slug);
              if (zone) router.push(zonePathOf(zone));
            }} />
          ) : (
            <div className="grid h-full place-items-center px-6 text-center text-sm text-[#5C5852]">{shown.length === 0 ? t.empty : '\u00a0'}</div>
          )}
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-[#5C5852]">{shown.length > 0 ? `${shown.length} ${locale === 'ar' ? 'حي' : locale === 'en' ? 'neighbourhoods' : 'quartiers'}` : ''}</p>
          <button type="button" onClick={() => router.push('/carte')} className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[#E7E3DC] bg-white px-4 text-sm font-semibold text-[#111111] transition-colors hover:border-[#111111]">
            {t.more}
          </button>
        </div>
      </div>
    </section>
  );
}
