import { Link } from '@/i18n/navigation';
import { PropertyCard } from '@/components/collection/PropertyCard';
import { formatNumber } from '@/lib/currency';
import type { Property } from '@/lib/types';
import type { OffPlanProgramme } from '@/lib/programmes';
import { programmeTitle } from '@/lib/programmes';
import type { QuartierPoi } from './poi';

type Locale = 'fr' | 'en' | 'ar';

const COPY = {
  fr: {
    listings: 'Annonces publiées',
    listingsEmpty: 'Aucune annonce Tivela n’est publiée dans ce quartier pour l’instant.',
    programmes: 'Programmes neufs',
    programmesEmpty: 'Aucun programme neuf publié dans ce quartier.',
    poi: 'À proximité',
    poiEmpty: 'Les points d’intérêt OpenStreetMap n’ont pas encore été relevés pour ce centroïde.',
    school: 'Écoles',
    transport: 'Transport',
    beach: 'Plage',
    health: 'Santé',
    shop: 'Commerces',
    other: 'Autres',
    invest: 'Calculateur investisseur',
    compare: 'Comparer ce quartier',
    heat: 'Carte des prix',
    sample: 'Échantillon zone'
  },
  en: {
    listings: 'Published listings',
    listingsEmpty: 'No Tivela listing is published in this neighbourhood yet.',
    programmes: 'New-build programmes',
    programmesEmpty: 'No published new-build programme in this neighbourhood.',
    poi: 'Nearby',
    poiEmpty: 'OpenStreetMap points of interest have not been recorded for this centroid yet.',
    school: 'Schools',
    transport: 'Transport',
    beach: 'Beach',
    health: 'Health',
    shop: 'Shops',
    other: 'Other',
    invest: 'Investor calculator',
    compare: 'Compare this neighbourhood',
    heat: 'Price map',
    sample: 'Zone sample'
  },
  ar: {
    listings: 'إعلانات منشورة',
    listingsEmpty: 'لا إعلان Tivela منشور في هذا الحي بعد.',
    programmes: 'برامج جديدة',
    programmesEmpty: 'لا برنامج جديد منشور في هذا الحي.',
    poi: 'بالقرب',
    poiEmpty: 'لم تُسجَّل بعد نقاط الاهتمام من OpenStreetMap لهذا المركز.',
    school: 'مدارس',
    transport: 'نقل',
    beach: 'شاطئ',
    health: 'صحة',
    shop: 'متاجر',
    other: 'أخرى',
    invest: 'حاسبة المستثمر',
    compare: 'قارن هذا الحي',
    heat: 'خريطة الأسعار',
    sample: 'عينة المنطقة'
  }
} as const;

export function QuartierEnrichment({
  locale,
  city,
  zone,
  listings,
  programmes,
  pois,
  sampleCount,
  currency,
  median
}: {
  locale: Locale;
  city: string;
  zone: string;
  listings: Property[];
  programmes: OffPlanProgramme[];
  pois: QuartierPoi[];
  sampleCount: number;
  currency: string;
  median: number;
}) {
  const copy = COPY[locale];
  const groups: QuartierPoi['group'][] = ['school', 'transport', 'beach', 'health', 'shop', 'other'];

  return (
    <section className="border-t border-[#E7E3DC] bg-[#FAF9F6]">
      <div className="mx-auto max-w-[1180px] space-y-12 px-4 py-14 md:px-8">
        <div className="flex flex-wrap gap-2">
          <Link href={`/investir?city=${city}&zone=${zone}&price=${Math.round(median * 120)}`} className="rounded-full bg-[#111111] px-4 py-2 text-sm font-semibold text-white">
            {copy.invest}
          </Link>
          <Link href={`/marche/comparer?a=${zone}`} className="rounded-full border border-[#E7E3DC] bg-white px-4 py-2 text-sm font-semibold">
            {copy.compare}
          </Link>
          <Link href={`/carte?zone=${zone}`} className="rounded-full border border-[#E7E3DC] bg-white px-4 py-2 text-sm font-semibold">
            {copy.heat}
          </Link>
        </div>
        <p className="text-sm text-[#5C5852]">
          {copy.sample} · n = {formatNumber(sampleCount, locale)} · {formatNumber(Math.round(median), locale)} {currency}/m²
        </p>

        <div>
          <h2 className="font-display text-3xl font-semibold">{copy.listings}</h2>
          {listings.length === 0 ? (
            <p className="mt-4 text-sm text-[#5C5852]">{copy.listingsEmpty}</p>
          ) : (
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {listings.slice(0, 6).map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </div>
          )}
        </div>

        <div>
          <h2 className="font-display text-3xl font-semibold">{copy.programmes}</h2>
          {programmes.length === 0 ? (
            <p className="mt-4 text-sm text-[#5C5852]">{copy.programmesEmpty}</p>
          ) : (
            <ul className="mt-4 grid gap-3 md:grid-cols-2">
              {programmes.map((programme) => (
                <li key={programme.slug} className="rounded-[24px] border border-[#E7E3DC] bg-white p-5">
                  <Link href={`/programmes/${programme.slug}`} className="font-semibold">
                    {programmeTitle(programme, locale)}
                  </Link>
                  <p className="mt-2 text-sm text-[#5C5852]">
                    {programme.priceFrom != null ? `${formatNumber(programme.priceFrom, locale)} ${programme.currency}` : '—'}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <h2 className="font-display text-3xl font-semibold">{copy.poi}</h2>
          {pois.length === 0 ? (
            <p className="mt-4 text-sm text-[#5C5852]">{copy.poiEmpty}</p>
          ) : (
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {groups.map((group) => {
                const items = pois.filter((poi) => poi.group === group);
                if (!items.length) return null;
                return (
                  <div key={group} className="rounded-[24px] border border-[#E7E3DC] bg-white p-5">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5C5852]">{copy[group]}</p>
                    <ul className="mt-3 space-y-1 text-sm">
                      {items.slice(0, 6).map((poi) => (
                        <li key={poi.id}>{poi.name}</li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
