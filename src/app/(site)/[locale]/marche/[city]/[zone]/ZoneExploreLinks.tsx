import { TransitionLink } from '@/components/navigation/TransitionLink';
import type { Locale } from '@/i18n/routing';

const COPY = {
  fr: {
    eyebrow: 'Poursuivre',
    title: 'Lire ce quartier',
    accent: 'dans Tivela',
    collection: 'Collection du quartier',
    simulator: 'Simulateur',
    programmes: 'Programmes',
    map: 'Carte des prix',
    memo: 'Mémo',
    sell: 'Vendre dans ce quartier'
  },
  en: {
    eyebrow: 'Continue',
    title: 'Read this neighbourhood',
    accent: 'in Tivela',
    collection: 'Neighbourhood collection',
    simulator: 'Simulator',
    programmes: 'Programmes',
    map: 'Price map',
    memo: 'Memo',
    sell: 'Sell in this neighbourhood'
  },
  ar: {
    eyebrow: 'متابعة',
    title: 'اقرأ هذا الحي',
    accent: 'في Tivela',
    collection: 'مجموعة الحي',
    simulator: 'المحاكي',
    programmes: 'البرامج',
    map: 'خريطة الأسعار',
    memo: 'المذكرة',
    sell: 'البيع في هذا الحي'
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
    { href: collectionHref, label: t.collection },
    { href: '/simulateur', label: t.simulator },
    { href: '/programmes', label: t.programmes },
    { href: '/carte', label: t.map },
    { href: '/memo', label: t.memo },
    { href: '/pour-proprietaires', label: t.sell }
  ];

  return (
    <section className="border-t border-[#E5E1D8] bg-[#FAF9F6]" aria-labelledby="zone-explore-title">
      <div className="mx-auto max-w-[1180px] px-4 py-14 md:px-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C5852]">{t.eyebrow}</p>
        <h2 id="zone-explore-title" className="mt-3 font-display text-3xl font-semibold tracking-tight text-[#111111]">
          {t.title} <em className="font-editorial">{t.accent}</em>
        </h2>
        <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <li key={item.href}>
              <TransitionLink
                href={item.href}
                className="flex h-full flex-col border border-[#E5E1D8] bg-white px-4 py-5 transition hover:border-[#111111]"
              >
                <span className="text-sm font-semibold text-[#111111]">{item.label}</span>
              </TransitionLink>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
