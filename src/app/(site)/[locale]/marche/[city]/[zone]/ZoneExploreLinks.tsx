import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';

const COPY = {
  fr: {
    eyebrow: 'Poursuivre',
    title: 'Lire ce quartier',
    accent: 'dans Tivela',
    collection: 'Collection du quartier',
    collectionHint: 'Biens filtrés sur la ville et la zone',
    simulator: 'Simulateur',
    simulatorHint: 'Notaire, crédit MRE, frais EAU',
    programmes: 'Programmes',
    programmesHint: 'Off-plan Maroc et Émirats',
    map: 'Carte des prix',
    mapHint: 'Hubs Maroc et Émirats',
    sell: 'Vendre dans ce quartier',
    sellHint: 'Mandat propriétaire et valorisation'
  },
  en: {
    eyebrow: 'Continue',
    title: 'Read this neighbourhood',
    accent: 'in Tivela',
    collection: 'Neighbourhood collection',
    collectionHint: 'Homes filtered to this city and zone',
    simulator: 'Simulator',
    simulatorHint: 'Notary, MRE mortgage, UAE fees',
    programmes: 'Programmes',
    programmesHint: 'Off-plan Morocco and Emirates',
    map: 'Price map',
    mapHint: 'Morocco and UAE hubs',
    sell: 'Sell in this neighbourhood',
    sellHint: 'Owner mandate and valuation'
  },
  ar: {
    eyebrow: 'متابعة',
    title: 'اقرأ هذا الحي',
    accent: 'في Tivela',
    collection: 'مجموعة الحي',
    collectionHint: 'عقارات مصفّاة حسب المدينة والمنطقة',
    simulator: 'المحاكي',
    simulatorHint: 'الموثق وقرض المغاربة ورسوم الإمارات',
    programmes: 'البرامج',
    programmesHint: 'على الخارطة في المغرب والإمارات',
    map: 'خريطة الأسعار',
    mapHint: 'محاور المغرب والإمارات',
    sell: 'البيع في هذا الحي',
    sellHint: 'تفويض المالك والتقييم'
  }
} as const;

export function ZoneExploreLinks({
  locale,
  city,
  zone
}: {
  locale: Locale;
  city: string;
  zone: string;
}) {
  const t = COPY[locale];
  const collectionHref = `/collection?city=${encodeURIComponent(city)}&hood=${encodeURIComponent(zone)}&q=${encodeURIComponent(zone)}`;
  const items = [
    { href: collectionHref, label: t.collection, hint: t.collectionHint },
    { href: '/simulateur', label: t.simulator, hint: t.simulatorHint },
    { href: '/programmes', label: t.programmes, hint: t.programmesHint },
    { href: '/carte', label: t.map, hint: t.mapHint },
    { href: '/pour-proprietaires', label: t.sell, hint: t.sellHint }
  ];

  return (
    <section className="border-t border-[#E5E1D8] bg-[#FAF9F6]" aria-labelledby="zone-explore-title">
      <div className="mx-auto max-w-[1180px] px-4 py-14 md:px-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C5852]">{t.eyebrow}</p>
        <h2 id="zone-explore-title" className="mt-3 font-display text-3xl font-semibold tracking-tight text-[#111111]">
          {t.title} <em className="font-editorial">{t.accent}</em>
        </h2>
        <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {items.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="flex h-full flex-col border border-[#E5E1D8] bg-white px-4 py-5 transition hover:border-[#111111]"
              >
                <span className="text-sm font-semibold text-[#111111]">{item.label}</span>
                <span className="mt-2 text-xs leading-5 text-[#6B6B6B]">{item.hint}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
