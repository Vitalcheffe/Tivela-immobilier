import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { JsonLd } from '@/components/ui/JsonLd';
import { getDeveloperProjects, getMarketZones } from '@/lib/data';
import { programmeTitle, toOffPlanProgramme } from '@/lib/programmes';
import { hubIndexable, isHubCity, zonesForCity } from '@/lib/seo-hubs';
import { breadcrumbJsonLd, buildMetadata, localePath } from '@/lib/seo';
import type { Locale } from '@/i18n/routing';

export async function generateMetadata({ params }: { params: Promise<{ locale: string; city: string }> }): Promise<Metadata> {
  const { locale, city } = await params;
  const loc = (locale === 'en' || locale === 'ar' ? locale : 'fr') as Locale;
  if (!isHubCity(city)) return { title: 'Tivela', robots: { index: false, follow: true } };
  const [zones, projects] = await Promise.all([getMarketZones(), getDeveloperProjects()]);
  const cityProjects = projects.filter((project) => project.city === city);
  const index = cityProjects.length > 0 || hubIndexable(zonesForCity(zones, city));
  return buildMetadata({
    title: loc === 'en' ? `Off-plan in ${city} | Tivela` : `Off-plan ${city} | Tivela`,
    description:
      loc === 'en'
        ? `Published off-plan programmes and zone medians for ${city}. Prices and delivery dates stay indicative.`
        : `Programmes off-plan publiés et médianes de zone pour ${city}. Prix et livraisons indicatifs.`,
    path: `/off-plan/${city}`,
    locale: loc,
    index
  });
}

export default async function OffPlanCityPage({ params }: { params: Promise<{ locale: string; city: string }> }) {
  const { locale, city } = await params;
  if (!isHubCity(city)) notFound();
  setRequestLocale(locale);
  const loc = (locale === 'en' || locale === 'ar' ? locale : 'fr') as 'fr' | 'en' | 'ar';
  const [zones, projects] = await Promise.all([getMarketZones(), getDeveloperProjects()]);
  const cityZones = zonesForCity(zones, city);
  const cityProjects = projects.filter((project) => project.city === city).map(toOffPlanProgramme);
  if (cityProjects.length === 0 && !hubIndexable(cityZones)) notFound();

  return (
    <main className="mx-auto max-w-[1080px] px-4 py-10">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Tivela', url: localePath(loc) },
          { name: 'Off-plan', url: localePath(loc, '/programmes') },
          { name: city, url: localePath(loc, `/off-plan/${city}`) }
        ])}
      />
      <h1 className="font-display text-4xl tracking-tight">{loc === 'en' ? `Off-plan in ${city}` : `Off-plan à ${city}`}</h1>
      <p className="mt-3 max-w-2xl text-sm leading-7 text-[#5C5852]">
        {loc === 'en'
          ? 'Only published programmes appear here. If none are live yet, the page stays useful through published zone medians and is indexed only when that data exists.'
          : 'Seuls les programmes publiés apparaissent ici. S’il n’y en a pas encore, la page s’appuie sur les médianes de zone publiées et n’est indexée que si ces données existent.'}
      </p>
      <ul className="mt-8 space-y-3">
        {cityProjects.map((programme) => (
          <li key={programme.slug}>
            <Link href={`/programmes/${programme.slug}`} className="block rounded-[20px] border border-[#E7E3DC] bg-white px-4 py-3">
              <span className="font-semibold">{programmeTitle(programme, loc)}</span>
              <span className="mt-1 block text-xs text-[#736E66]">
                {programme.developerName || (loc === 'en' ? 'Developer not named' : 'Promoteur non nommé')}
                {programme.delivery ? ` · ${programme.delivery}` : ''}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {cityProjects.length === 0 ? (
        <p className="mt-6 text-sm text-[#736E66]">
          {loc === 'en' ? 'No published programme in this city yet.' : 'Aucun programme publié dans cette ville pour l’instant.'}{' '}
          <Link href={`/acheter/${city}`} className="font-semibold text-[#111111]">
            {loc === 'en' ? 'See zone medians' : 'Voir les médianes de zone'}
          </Link>
        </p>
      ) : null}
    </main>
  );
}
