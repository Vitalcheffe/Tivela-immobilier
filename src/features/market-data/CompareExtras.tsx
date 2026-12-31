import { formatNumber } from '@/lib/currency';
import type { ZoneMedian } from '@/lib/data';
import { zoneNameOf } from '@/lib/data';

type Locale = 'fr' | 'en' | 'ar';

export function CompareExtras({
  locale,
  zones,
  listingCounts,
  programmeCounts
}: {
  locale: Locale;
  zones: ZoneMedian[];
  listingCounts: Record<string, number>;
  programmeCounts: Record<string, number>;
}) {
  if (zones.length < 2) return null;
  const listingsLabel = locale === 'en' ? 'Published listings' : locale === 'ar' ? 'إعلانات منشورة' : 'Annonces publiées';
  const programmesLabel = locale === 'en' ? 'New-build programmes' : locale === 'ar' ? 'برامج جديدة' : 'Programmes neufs';
  const empty = locale === 'en' ? 'None published' : locale === 'ar' ? 'لا شيء منشور' : 'Aucun publié';

  return (
    <div className="mt-8 grid gap-4 md:grid-cols-2">
      <div className="rounded-[24px] border border-[#E7E3DC] bg-white p-5">
        <h2 className="text-sm font-semibold">{listingsLabel}</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {zones.map((zone) => (
            <li key={`l-${zone.slug}`} className="flex justify-between gap-3">
              <span>{zoneNameOf(zone, locale)}</span>
              <span className="tabular-nums">{listingCounts[zone.slug] ? formatNumber(listingCounts[zone.slug], locale) : empty}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="rounded-[24px] border border-[#E7E3DC] bg-white p-5">
        <h2 className="text-sm font-semibold">{programmesLabel}</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {zones.map((zone) => (
            <li key={`p-${zone.slug}`} className="flex justify-between gap-3">
              <span>{zoneNameOf(zone, locale)}</span>
              <span className="tabular-nums">{programmeCounts[zone.slug] ? formatNumber(programmeCounts[zone.slug], locale) : empty}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
