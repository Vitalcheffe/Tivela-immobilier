'use client';

import { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { useLocale } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import type { ZoneMedian } from '@/lib/data';

const AtlasMap = dynamic(() => import('@/components/map/AtlasMap').then((mod) => mod.AtlasMap), {
  ssr: false,
  loading: () => <div className="h-[420px] rounded-[28px] border border-[#E7E3DC] bg-white" />
});

const COPY = {
  fr: { eyebrow: 'Carte', title: 'Zones publiées,', accent: 'Maroc et Dubaï.', lead: 'Chaque pastille ouvre le guide de zone. Les médianes sont des estimations Tivela, pas un stock d’annonces.', empty: 'Les zones publiées apparaîtront ici.', ma: 'Maroc', ae: 'Dubaï' },
  en: { eyebrow: 'Map', title: 'Published zones,', accent: 'Morocco and Dubai.', lead: 'Each marker opens the zone guide. Medians are Tivela estimates, not listing inventory.', empty: 'Published zones will appear here.', ma: 'Morocco', ae: 'Dubai' },
  ar: { eyebrow: 'الخريطة', title: 'المناطق المنشورة،', accent: 'المغرب ودبي.', lead: 'كل علامة تفتح دليل المنطقة. الوسطاء تقديرات تيڤيلا وليست مخزون إعلانات.', empty: 'ستظهر المناطق المنشورة هنا.', ma: 'المغرب', ae: 'دبي' }
} as const;

export function HomeMarketMap({ zones }: { zones: ZoneMedian[] }) {
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  const router = useRouter();
  const t = COPY[locale];
  const [market, setMarket] = useState<'MA' | 'AE'>('MA');
  const visible = useMemo(() => zones.filter((zone) => zone.country === market), [zones, market]);
  const values = useMemo(() => Object.fromEntries(visible.map((zone) => [zone.slug, zone.medianPricePerSqm])), [visible]);
  const labels = useMemo(
    () => Object.fromEntries(visible.map((zone) => [zone.slug, `${Math.round(zone.medianPricePerSqm)} ${zone.currency}`])),
    [visible]
  );
  const names = useMemo(() => Object.fromEntries(visible.map((zone) => [zone.slug, zone.name[locale]])), [visible, locale]);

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
          <div className="mt-6 h-[420px] overflow-hidden rounded-[28px] border border-[#E7E3DC]">
            <AtlasMap
              market={market}
              place=""
              zones={visible}
              metric="price"
              values={values}
              labels={labels}
              names={names}
              selectedId=""
              dimIds={[]}
              satellite={false}
              pitch3d={false}
              locale={locale}
              cameraNonce={market === 'MA' ? 1 : 2}
              flyTo={null}
              onSelect={(slug) => {
                const zone = visible.find((item) => item.slug === slug);
                if (zone) router.push(`/marche/${zone.city}/${zone.slug}`);
              }}
              onFail={() => undefined}
            />
          </div>
        )}
      </div>
    </section>
  );
}
