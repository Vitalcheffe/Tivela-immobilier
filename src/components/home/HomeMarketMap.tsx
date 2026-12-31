'use client';

import { useMemo } from 'react';
import dynamic from 'next/dynamic';
import { useLocale } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import type { ZoneMedian } from '@/lib/data';

const AtlasMap = dynamic(() => import('@/components/map/AtlasMap').then((mod) => mod.AtlasMap), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-canvas" aria-hidden />
});

/** La carte elle-même : montée par HomeMarketMapGate quand elle approche de l'écran. */
export function HomeMarketMap({ zones }: { zones: ZoneMedian[] }) {
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  const router = useRouter();
  const values = useMemo(() => Object.fromEntries(zones.map((zone) => [zone.slug, zone.medianPricePerSqm])), [zones]);
  const labels = useMemo(
    () => Object.fromEntries(zones.map((zone) => [zone.slug, `${Math.round(zone.medianPricePerSqm)} ${zone.currency}`])),
    [zones]
  );
  const names = useMemo(() => Object.fromEntries(zones.map((zone) => [zone.slug, zone.name[locale]])), [zones, locale]);

  return (
    <AtlasMap
      market={zones[0]?.country === 'AE' ? 'AE' : 'MA'}
      place=""
      zones={zones}
      metric="price"
      values={values}
      labels={labels}
      names={names}
      selectedId=""
      dimIds={[]}
      satellite={false}
      pitch3d={false}
      locale={locale}
      cameraNonce={zones[0]?.country === 'AE' ? 2 : 1}
      flyTo={null}
      onSelect={(slug) => {
        const zone = zones.find((item) => item.slug === slug);
        if (zone) router.push(`/marche/${zone.city}/${zone.slug}`);
      }}
      onFail={() => undefined}
    />
  );
}
