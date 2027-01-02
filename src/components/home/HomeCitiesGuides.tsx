import { Link } from '@/i18n/navigation';
import { GUIDES } from '@/data/guides';
import type { ZoneMedian } from '@/lib/data';
import { formatNumber } from '@/lib/currency';

const CITIES = [
  { slug: 'casablanca', fr: 'Casablanca', en: 'Casablanca', ar: 'الدار البيضاء' },
  { slug: 'marrakech', fr: 'Marrakech', en: 'Marrakech', ar: 'مراكش' },
  { slug: 'rabat', fr: 'Rabat', en: 'Rabat', ar: 'الرباط' },
  { slug: 'tanger', fr: 'Tanger', en: 'Tangier', ar: 'طنجة' },
  { slug: 'agadir', fr: 'Agadir', en: 'Agadir', ar: 'أكادير' },
  { slug: 'dubai', fr: 'Dubaï', en: 'Dubai', ar: 'دبي' }
] as const;

const COPY = {
  fr: { cities: 'Villes phares', citiesAccent: 'du corridor.', guides: 'Guides', guidesAccent: 'pour décider.', market: 'Chiffres marché', marketAccent: 'estimation Tivela.', zones: 'zones publiées', empty: 'Aucune médiane publiée pour cette ville.', reading: 'min' },
  en: { cities: 'Key cities', citiesAccent: 'on the corridor.', guides: 'Guides', guidesAccent: 'to decide.', market: 'Market figures', marketAccent: 'Tivela estimate.', zones: 'published zones', empty: 'No published median for this city yet.', reading: 'min' },
  ar: { cities: 'مدن رئيسية', citiesAccent: 'على الممر.', guides: 'أدلة', guidesAccent: 'لاتخاذ القرار.', market: 'أرقام السوق', marketAccent: 'تقدير تيڤيلا.', zones: 'مناطق منشورة', empty: 'لا وسيط منشور لهذه المدينة بعد.', reading: 'دقيقة' }
} as const;

export function HomeCitiesGuides({
  locale,
  zones
}: {
  locale: 'fr' | 'en' | 'ar';
  zones: ZoneMedian[];
}) {
  const t = COPY[locale];
  const guides = GUIDES.slice(0, 3);

  return (
    <>
      <section className="mx-auto max-w-[1180px] px-4 py-16 md:px-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C5852]">{t.market}</p>
        <h2 className="mt-3 font-display text-[clamp(1.8rem,5vw,3rem)] font-semibold tracking-tight">
          {t.market} <em className="font-editorial">{t.marketAccent}</em>
        </h2>
        <p className="mt-3 text-sm text-[#5C5852]">{zones.length} {t.zones}</p>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CITIES.map((city) => {
            const cityZones = zones.filter((zone) => zone.city === city.slug);
            const median = cityZones.length
              ? Math.round(cityZones.reduce((sum, zone) => sum + zone.medianPricePerSqm, 0) / cityZones.length)
              : null;
            return (
              <Link key={city.slug} href={`/acheter/${city.slug}`} className="rounded-[24px] border border-[#E7E3DC] bg-white p-5">
                <p className="font-semibold">{city[locale]}</p>
                <p className="mt-2 text-sm text-[#5C5852]">
                  {median
                    ? `${formatNumber(median, locale)} ${cityZones[0]?.currency}/m² · ${cityZones.length} ${t.zones}`
                    : t.empty}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="border-y border-[#E7E3DC] bg-white">
        <div className="mx-auto max-w-[1180px] px-4 py-16 md:px-8">
          <h2 className="font-display text-[clamp(1.8rem,5vw,3rem)] font-semibold tracking-tight">
            {t.guides} <em className="font-editorial">{t.guidesAccent}</em>
          </h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {guides.map((guide) => (
              <Link key={guide.slug} href={`/guides/${guide.slug}`} className="rounded-[24px] border border-[#E7E3DC] bg-[#FAF9F6] p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C5852]">{guide.readingMinutes} {locale === 'ar' && guide.readingMinutes >= 3 && guide.readingMinutes <= 10 ? 'دقائق' : t.reading}</p>
                <h3 className="mt-2 text-lg font-semibold">{guide.title[locale]}</h3>
                <p className="mt-2 text-sm leading-6 text-[#5C5852]">{guide.dek[locale]}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
