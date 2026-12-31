'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { useLocale } from 'next-intl';
import type { ZoneMedian } from '@/lib/data';

/* Chargée uniquement quand le bloc carte approche de l'écran (voir HomeMarketMapGate). */
const HomeMarketMap = dynamic(() => import('@/components/home/HomeMarketMap').then((mod) => mod.HomeMarketMap), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-canvas" aria-hidden />
});

const COPY = {
  fr: { eyebrow: 'Carte', title: 'Zones publiées,', accent: 'Maroc et Dubaï.', lead: 'Chaque pastille ouvre le guide de zone. Les médianes sont des estimations Tivela, pas un stock d’annonces.', empty: 'Les zones publiées apparaîtront ici.', ma: 'Maroc', ae: 'Dubaï' },
  en: { eyebrow: 'Map', title: 'Published zones,', accent: 'Morocco and Dubai.', lead: 'Each marker opens the zone guide. Medians are Tivela estimates, not listing inventory.', empty: 'Published zones will appear here.', ma: 'Morocco', ae: 'Dubai' },
  ar: { eyebrow: 'الخريطة', title: 'المناطق المنشورة،', accent: 'المغرب ودبي.', lead: 'كل علامة تفتح دليل المنطقة. الوسطاء تقديرات تيڤيلا وليست مخزون إعلانات.', empty: 'ستظهر المناطق المنشورة هنا.', ma: 'المغرب', ae: 'دبي' }
} as const;

export function HomeMarketMapGate({ zones }: { zones: ZoneMedian[] }) {
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  const t = COPY[locale] ?? COPY.fr;
  const [market, setMarket] = useState<'MA' | 'AE'>('MA');
  const visible = useMemo(() => zones.filter((zone) => zone.country === market), [zones, market]);
  const [ready, setReady] = useState(false);
  const hasZones = visible.length > 0;
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = boxRef.current;
    if (!node || ready) return;
    // La carte se charge quand son cadre entre dans l'écran : ~500 Ko de scripts
    // (MapLibre) ne sont téléchargés que si le visiteur fait défiler jusqu'à elle.
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setReady(true);
      },
      { rootMargin: '0px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [ready, hasZones]);

  return (
    <section className="border-y border-[#E7E3DC] bg-white">
      <div className="mx-auto max-w-[1180px] px-4 py-16 md:px-8 md:py-20">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C5852]">{t.eyebrow}</p>
        <h2 className="mt-3 font-display text-[clamp(1.8rem,5vw,3rem)] font-semibold tracking-tight">
          {t.title} <em className="font-editorial">{t.accent}</em>
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-[#5C5852]">{t.lead}</p>
        <div className="mt-6 flex gap-2">
          {(['MA', 'AE'] as const).map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setMarket(id)}
              className={`min-h-11 rounded-full px-4 text-sm font-semibold ${market === id ? 'bg-[#111111] text-white' : 'border border-[#E7E3DC] bg-white'}`}
            >
              {id === 'MA' ? t.ma : t.ae}
            </button>
          ))}
        </div>
        {visible.length === 0 ? (
          <p className="mt-8 rounded-[28px] border border-[#E7E3DC] bg-[#FAF9F6] p-6 text-sm text-[#5C5852]">{t.empty}</p>
        ) : (
          <div ref={boxRef} className="mt-6 h-[420px] overflow-hidden rounded-[28px] border border-[#E7E3DC] bg-canvas" aria-busy={!ready}>
            {ready ? <HomeMarketMap zones={visible} /> : null}
          </div>
        )}
      </div>
    </section>
  );
}
