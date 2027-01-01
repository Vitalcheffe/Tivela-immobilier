import { Link } from '@/i18n/navigation';
import { JsonLd } from '@/components/ui/JsonLd';
import { getIpaiAnchor, getNationalIpai } from '@/data/ipai-anchors';
import { getDeveloperProjects, getMarketZones, toZoneMedian, zoneNameOf, zonePathOf } from '@/lib/data';
import { formatNumber } from '@/lib/currency';
import { observationWindowLabel, zoneSourceLabel } from '@/lib/market/provenance';
import { programmeTitle, toOffPlanProgramme } from '@/lib/programmes';
import { breadcrumbJsonLd, buildFaqJsonLd } from '@/lib/seo';
import { SITE } from '@/lib/constants';
import { universeIntro, universeFaqs, universeSections } from '@/lib/search-universe/copy';
import { universeIndexable, universeNoindexReason } from '@/lib/search-universe/indexability';
import { relatedLinks, universeToolLinks } from '@/lib/search-universe/links';
import { comparisonSides, dubaiZonesOnly, mapStopForPage, mapStopHref, pageCountry, pagePlaceKey, pagePlaceLabel, pageZoneSlug, placeLabelOf, zonesForPage, zonesForSide } from '@/lib/search-universe/places';
import { factsForPage } from '@/lib/search-universe/facts';
import { emirateReceipt, isReceiptEmirate, type ReceiptEmirate } from '@/lib/fees/emirates';
import { LandingMapLoader } from './LandingMapLoader';
import { hubPath } from '@/lib/search-universe/catalog';
import type { UniversePage } from '@/lib/search-universe/types';
import type { MarketZone } from '@/lib/types';
import { LandingModules } from './LandingModules';

function receiptForPage(page: UniversePage): 'corridor' | 'hidden' | ReceiptEmirate {
  const place = pagePlaceKey(page);
  const emirate = isReceiptEmirate(place) ? place : page.slug.includes('abu-dhabi') || page.cluster.includes('abu-dhabi') ? 'abu-dhabi' : null;
  if (!emirate) return 'corridor';
  return emirateReceipt(emirate, 1_000_000) ? emirate : 'hidden';
}

function listedZones(page: UniversePage, priced: MarketZone[]): MarketZone[] {
  if (page.template !== 'comparison') return priced.slice(0, 8);
  const ma = priced.filter((zone) => zone.country === 'MA').slice(0, 4);
  const ae = priced.filter((zone) => zone.country === 'AE').slice(0, 4);
  return [...ma, ...ae];
}

export async function UniverseLandingPage({ page }: { page: UniversePage }) {
  const [zones, projects] = await Promise.all([getMarketZones(), getDeveloperProjects()]);
  const scoped = zonesForPage(page, zones);
  const priced = scoped.filter((zone) => zone.median_price_per_sqm > 0);
  const indexable = universeIndexable(page, zones);
  const faqs = universeFaqs(page, zones);
  const intro = universeIntro(page, zones);
  const sections = universeSections(page, zones);
  const related = relatedLinks(page);
  const tools = universeToolLinks(page);
  const place = pagePlaceLabel(page);
  const country = pageCountry(page);
  const lang = page.lang;
  const ipaiCity = pagePlaceKey(page);
  const ipaiCities = new Set(['national', 'casablanca', 'rabat', 'marrakech', 'tanger', 'agadir', 'fes', 'meknes', 'kenitra', 'el-jadida', 'maroc']);
  const ipai = country !== 'AE' && ipaiCities.has(ipaiCity) ? getIpaiAnchor(ipaiCity === 'maroc' ? 'national' : ipaiCity) : null;
  const national = getNationalIpai();
  const programmes = projects
    .map(toOffPlanProgramme)
    .filter((programme) => {
      if (page.template !== 'off-plan-city') return false;
      const key = pagePlaceKey(page);
      if (key === 'maroc' || key === 'morocco') return programme.city !== 'dubai';
      if (page.cluster.includes('dev-')) {
        const developer = page.cluster.replace('off-plan-dev-', '');
        return (programme.developerName || '').toLowerCase().includes(developer);
      }
      return programme.city === key || programme.city === pagePlaceKey(page);
    });
  const sides = comparisonSides(page);
  const facts = factsForPage(page);
  const mapStop = mapStopForPage(page, zones);
  const dubaiLabel = (page.market === 'UAE' && pagePlaceKey(page) !== 'dubai' && dubaiZonesOnly(priced)) || page.cluster.includes('dev-');
  const receipt = receiptForPage(page);
  const wa = SITE.whatsappPhone ? `https://wa.me/${SITE.whatsappPhone}` : `/${lang}/contact`;

  return (
    <main className="bg-[#FAF9F6] text-[#111111]">
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: 'Tivela', url: `/${lang}` },
            { name: lang === 'fr' ? 'Investir' : 'Invest', url: hubPath(lang) },
            { name: page.h1, url: page.slug }
          ]),
          buildFaqJsonLd(faqs.map((faq) => ({ question: faq.q, answer: faq.a })))
        ]}
      />
      <article className="mx-auto max-w-[1080px] px-4 py-10 pb-32 md:px-6 md:py-14 md:pb-20">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C5852]">
          {page.market === 'UAE' ? (lang === 'fr' ? 'Émirats' : 'UAE') : page.market === 'Morocco' ? (lang === 'fr' ? 'Maroc' : 'Morocco') : lang === 'fr' ? 'Maroc ↔ Émirats' : 'Morocco ↔ UAE'}
        </p>
        <h1 className="mt-3 font-display text-4xl tracking-tight md:text-5xl">{page.h1}</h1>
        <div className="mt-5 max-w-3xl space-y-3 text-sm leading-7 text-[#5C5852] md:text-base">
          {intro.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        {!indexable ? (
          <p className="mt-4 text-xs text-[#736E66]">{universeNoindexReason(page, zones)}</p>
        ) : null}

        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/contact" className="inline-flex min-h-11 items-center rounded-full bg-[#111111] px-5 text-sm font-semibold text-[#FAF9F6]">
            {lang === 'fr' ? 'Parler du projet' : 'Talk about the project'}
          </Link>
          <a href={wa} className="inline-flex min-h-11 items-center rounded-full border border-[#E7E3DC] bg-white px-5 text-sm font-semibold">
            WhatsApp
          </a>
          <Link href="/collection" className="inline-flex min-h-11 items-center rounded-full border border-[#E7E3DC] bg-white px-5 text-sm font-semibold">
            {lang === 'fr' ? 'Créer une alerte' : 'Create an alert'}
          </Link>
        </div>

        {priced.length ? (
          <section className="mt-10">
            <h2 className="font-display text-2xl tracking-tight">
              {dubaiLabel
                ? lang === 'fr'
                  ? 'Médianes publiées à Dubaï'
                  : 'Published Dubai medians'
                : lang === 'fr'
                  ? 'Médianes publiées'
                  : 'Published medians'}
            </h2>
            <ul className="mt-4 grid gap-3 md:grid-cols-2">
              {listedZones(page, priced).map((zone) => (
                <li key={zone.slug} className="rounded-[20px] border border-[#E7E3DC] bg-white px-4 py-3">
                  <Link href={zonePathOf(zone)} className="font-semibold">
                    {zoneNameOf(toZoneMedian(zone), lang)}
                  </Link>
                  <p className="mt-1 text-sm tabular-nums text-[#5C5852]">
                    {formatNumber(Math.round(zone.median_price_per_sqm), lang)} {zone.currency}/m²
                    {zone.gross_yield_pct != null ? ` · ${lang === 'fr' ? String(zone.gross_yield_pct).replace('.', ',') : zone.gross_yield_pct} %` : ''}
                    {zone.sample_count != null ? ` · n=${zone.sample_count}` : ''}
                  </p>
                  <p className="mt-2 text-xs text-[#736E66]">{zoneSourceLabel(zone, lang)}</p>
                  <p className="text-xs text-[#736E66]">{observationWindowLabel(zone, lang)}</p>
                </li>
              ))}
            </ul>
          </section>
        ) : page.template === 'city-invest' || page.template === 'community' || page.template === 'luxury-city' || page.template === 'off-plan-city' ? (
          <section className="mt-10 rounded-[24px] border border-[#E7E3DC] bg-white p-5">
            <h2 className="font-display text-2xl tracking-tight">{lang === 'fr' ? 'Couverture en cours' : 'Coverage in progress'}</h2>
            <p className="mt-3 text-sm leading-7 text-[#5C5852]">
              {lang === 'fr'
                ? `${place} est une place suivie. Aucune médiane sourcée n’est publiée pour l’instant.`
                : `${place} is a tracked place. No sourced median is published yet.`}
            </p>
          </section>
        ) : null}

        {ipai ? (
          <section className="mt-8 rounded-[24px] border border-[#E7E3DC] bg-white p-5">
            <h2 className="font-display text-2xl tracking-tight">IPAI {ipai.period}</h2>
            <p className="mt-2 text-sm text-[#5C5852]">
              {ipai.source} · {ipai.bulletin}
              {ipai.indexGlobal != null ? ` · ${lang === 'fr' ? 'indice' : 'index'} ${ipai.indexGlobal}` : ''}
              {ipai.yoyPct != null ? ` · YoY ${ipai.yoyPct} %` : ''}
            </p>
            <p className="mt-2 text-xs text-[#736E66]">
              {lang === 'fr'
                ? `L’IPAI mesure un mouvement d’indice (base 100), pas un prix au m². National ${national.period} : ${national.yoyPct} %.`
                : `IPAI measures an index movement (base 100), not a price per m². National ${national.period}: ${national.yoyPct}%.`}
            </p>
          </section>
        ) : null}

        {sides ? (
          <section className="mt-8 grid gap-3 md:grid-cols-2">
            {[sides.left, sides.right].map((side) => {
              const sideZones = zonesForSide(side, zones).filter((zone) => zone.median_price_per_sqm > 0);
              const avg = sideZones.length
                ? Math.round(sideZones.reduce((sum, zone) => sum + zone.median_price_per_sqm, 0) / sideZones.length)
                : null;
              return (
                <div key={side} className="rounded-[24px] border border-[#E7E3DC] bg-white p-5">
                  <h2 className="font-display text-2xl tracking-tight">{placeLabelOf(side, lang)}</h2>
                  <p className="mt-2 text-sm text-[#5C5852]">
                    {avg
                      ? `${formatNumber(avg, lang)} ${sideZones[0]?.currency}/m² · ${sideZones.length} ${lang === 'fr' ? 'zones' : 'zones'}`
                      : lang === 'fr'
                        ? 'Médiane non publiée'
                        : 'Median not published'}
                  </p>
                </div>
              );
            })}
          </section>
        ) : null}

        {programmes.length ? (
          <section className="mt-8">
            <h2 className="font-display text-2xl tracking-tight">{lang === 'fr' ? 'Programmes publiés' : 'Published programmes'}</h2>
            <ul className="mt-4 space-y-3">
              {programmes.slice(0, 8).map((programme) => (
                <li key={programme.slug}>
                  <Link href={`/programmes/${programme.slug}`} className="block rounded-[20px] border border-[#E7E3DC] bg-white px-4 py-3">
                    <span className="font-semibold">{programmeTitle(programme, lang)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {sections.map((section) => (
          <section key={section.title} className="mt-8">
            <h2 className="font-display text-2xl tracking-tight">{section.title}</h2>
            <p className="mt-3 max-w-3xl text-sm leading-7 text-[#5C5852]">{section.body}</p>
          </section>
        ))}

        {facts.length ? (
          <section className="mt-10">
            <h2 className="font-display text-2xl tracking-tight">{lang === 'fr' ? 'Faits sourcés' : 'Sourced facts'}</h2>
            <ul className="mt-4 space-y-3">
              {facts.map((fact) => (
                <li key={fact.title} className="rounded-[20px] border border-[#E7E3DC] bg-white px-4 py-3">
                  <p className="font-semibold">{fact.title}</p>
                  <p className="mt-2 text-sm leading-7 text-[#5C5852]">{fact.body}</p>
                  <p className="mt-2 text-xs text-[#736E66]">
                    {fact.source} · {fact.dated}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <LandingModules
          locale={lang}
          zones={scoped.map(toZoneMedian)}
          initialSlug={pageZoneSlug(page) ?? priced[0]?.slug}
          country={country}
          receipt={receipt}
        />

        <section className="mt-10 rounded-[24px] border border-[#E7E3DC] bg-white p-5">
          <h2 className="font-display text-2xl tracking-tight">{lang === 'fr' ? 'Carte' : 'Map'}</h2>
          {mapStop ? (
            <div className="mt-4">
              <LandingMapLoader lat={mapStop.lat} lng={mapStop.lng} label={mapStop.label} />
            </div>
          ) : (
            <p className="mt-2 text-sm text-[#5C5852]">
              {lang === 'fr' ? 'Aucune coordonnée publiée pour cette page.' : 'No published coordinates for this page.'}
            </p>
          )}
          <Link href={mapStopHref(page, lang).replace(`/${lang}`, '')} className="mt-4 inline-flex min-h-11 items-center font-semibold">
            {lang === 'fr' ? 'Ouvrir la carte complète' : 'Open the full map'}
          </Link>
        </section>

        <section className="mt-10">
          <h2 className="font-display text-2xl tracking-tight">{lang === 'fr' ? 'Outils' : 'Tools'}</h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {tools.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="inline-flex min-h-11 items-center rounded-full border border-[#E7E3DC] bg-white px-4 text-sm">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-10">
          <h2 className="font-display text-2xl tracking-tight">{lang === 'fr' ? 'Pages liées' : 'Related pages'}</h2>
          <ul className="mt-4 grid gap-2 md:grid-cols-2">
            {related.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="block rounded-[16px] border border-[#E7E3DC] bg-white px-4 py-3 text-sm font-semibold">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-10">
          <h2 className="font-display text-2xl tracking-tight">FAQ</h2>
          <dl className="mt-4 space-y-4">
            {faqs.map((faq) => (
              <div key={faq.q} className="rounded-[20px] border border-[#E7E3DC] bg-white px-4 py-3">
                <dt className="font-semibold">{faq.q}</dt>
                <dd className="mt-2 text-sm leading-7 text-[#5C5852]">{faq.a}</dd>
              </div>
            ))}
          </dl>
        </section>
      </article>
    </main>
  );
}
