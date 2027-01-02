import { Link } from '@/i18n/navigation';
import { JsonLd } from '@/components/ui/JsonLd';
import { breadcrumbJsonLd } from '@/lib/seo';
import { hubGroups } from '@/lib/search-universe/links';
import { pathWithoutLocale } from '@/lib/search-universe/catalog';
import type { UniverseLang } from '@/lib/search-universe/types';

const INTENT_LABEL: Record<string, { fr: string; en: string }> = {
  'city-invest': { fr: 'Investir par ville', en: 'Invest by city' },
  community: { fr: 'Quartiers et communautés', en: 'Districts and communities' },
  'off-plan-city': { fr: 'Off-plan et promoteurs', en: 'Off-plan and developers' },
  'luxury-city': { fr: 'Luxe', en: 'Luxury' },
  comparison: { fr: 'Comparaisons', en: 'Comparisons' },
  guide: { fr: 'Guides', en: 'Guides' },
  'golden-visa': { fr: 'Golden Visa', en: 'Golden Visa' },
  mortgage: { fr: 'Financement', en: 'Mortgage' },
  costs: { fr: 'Frais et fiscalité', en: 'Costs and tax' },
  audience: { fr: 'Profils d’acheteurs', en: 'Buyer profiles' }
};

export function UniverseHub({ lang }: { lang: UniverseLang }) {
  const groups = hubGroups(lang);
  const title = lang === 'fr' ? 'Investir au Maroc et aux Émirats' : 'Invest in Morocco and the UAE';
  const lead =
    lang === 'fr'
      ? 'Index des pages marché : pays, villes, communautés et intentions d’achat. Chaque page n’affiche une médiane que lorsqu’elle est publiée.'
      : 'Index of market pages: country, city, community and buying intent. Each page shows a median only when it is published.';

  return (
    <main className="bg-[#FAF9F6] px-4 py-10 md:px-6 md:py-14">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Tivela', url: `/${lang}` },
          { name: title, url: lang === 'fr' ? '/fr/investir' : '/en/invest' }
        ])}
      />
      <div className="mx-auto max-w-[1080px]">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C5852]">
          {lang === 'fr' ? 'Index marché' : 'Market index'}
        </p>
        <h1 className="mt-3 font-display text-4xl tracking-tight md:text-5xl">{title}</h1>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-[#5C5852] md:text-base">{lead}</p>
        <p className="mt-4">
          <Link href="/investir" className="inline-flex min-h-11 items-center font-semibold">
            {lang === 'fr' ? 'Ouvrir le calculateur investisseur' : 'Open the investor calculator'}
          </Link>
        </p>

        <section className="mt-10">
          <h2 className="font-display text-2xl">{lang === 'fr' ? 'Par pays puis ville' : 'By country, then city'}</h2>
          <div className="mt-4 grid gap-6 md:grid-cols-2">
            <HubList title={lang === 'fr' ? 'Maroc' : 'Morocco'} pages={groups.cities.filter((page) => page.market !== 'UAE')} />
            <HubList title={lang === 'fr' ? 'Émirats' : 'UAE'} pages={groups.cities.filter((page) => page.market === 'UAE')} />
          </div>
        </section>

        <section className="mt-10">
          <h2 className="font-display text-2xl">{lang === 'fr' ? 'Communautés' : 'Communities'}</h2>
          <HubList title="" pages={groups.communities} />
        </section>

        {groups.byIntent.map((group) => (
          <section key={group.template} className="mt-10">
            <h2 className="font-display text-2xl">{INTENT_LABEL[group.template][lang]}</h2>
            <HubList title="" pages={group.pages} />
          </section>
        ))}
      </div>
    </main>
  );
}

function HubList({ title, pages }: { title: string; pages: { slug: string; h1: string }[] }) {
  return (
    <div>
      {title ? <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-[#5C5852]">{title}</h3> : null}
      <ul className="mt-3 grid gap-2">
        {pages.map((page) => (
          <li key={page.slug}>
            <Link href={pathWithoutLocale(page.slug)} className="block rounded-[16px] border border-[#E7E3DC] bg-white px-4 py-3 text-sm font-semibold">
              {page.h1}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
