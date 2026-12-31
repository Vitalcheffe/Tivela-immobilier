import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { ReportSubscribeForm } from '@/features/market-report/ReportSubscribeForm';
import { generateAndStoreReport, getPublishedReport, listPublishedPeriods } from '@/features/market-report/store';
import { currentPeriod } from '@/features/market-data/stats';
import { JsonLd } from '@/components/ui/JsonLd';
import { formatNumber } from '@/lib/currency';
import { absoluteUrl, buildMetadata, localePath } from '@/lib/seo';
import type { Locale } from '@/i18n/routing';

const COPY = {
  fr: {
    title: 'Rapport marché mensuel Maroc et Dubaï — Tivela',
    description: 'Rapport mensuel généré à partir des zones publiées, des agrégats market_intel et des annonces Tivela. Destiné à la presse et au SEO.',
    h1: 'Rapport marché mensuel',
    lead: 'Médianes de zone, mouvements annuels et état des échantillons. Aucun chiffre n’est inventé.',
    pdf: 'Télécharger le PDF',
    empty: 'Données insuffisantes pour publier un rapport ce mois-ci.',
    morocco: 'Maroc',
    dubai: 'Dubaï',
    archives: 'Archives'
  },
  en: {
    title: 'Monthly Morocco and Dubai market report — Tivela',
    description: 'Monthly report built from published zones, market_intel aggregates and Tivela listings. Written for press and SEO.',
    h1: 'Monthly market report',
    lead: 'Zone medians, yearly moves and sample status. No figure is invented.',
    pdf: 'Download the PDF',
    empty: 'Not enough data to publish a report this month.',
    morocco: 'Morocco',
    dubai: 'Dubai',
    archives: 'Archive'
  },
  ar: {
    title: 'تقرير السوق الشهري المغرب ودبي — Tivela',
    description: 'تقرير شهري من المناطق المنشورة ومجاميع market_intel وإعلانات Tivela.',
    h1: 'تقرير السوق الشهري',
    lead: 'متوسطات المناطق والتحركات السنوية وحالة العينات. لا رقم مختلق.',
    pdf: 'تحميل PDF',
    empty: 'البيانات غير كافية لنشر تقرير هذا الشهر.',
    morocco: 'المغرب',
    dubai: 'دبي',
    archives: 'الأرشيف'
  }
} as const;

function asLocale(locale: string): 'fr' | 'en' | 'ar' {
  return locale === 'en' || locale === 'ar' ? locale : 'fr';
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = asLocale(locale);
  return buildMetadata({ title: COPY[loc].title, description: COPY[loc].description, path: '/rapport-marche', locale: loc });
}

export default async function RapportMarchePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const loc = asLocale(locale);
  setRequestLocale(loc as Locale);
  const copy = COPY[loc];
  const period = currentPeriod();
  const stored = await getPublishedReport(period);
  const payload = stored ?? (await generateAndStoreReport(period));
  const archives = await listPublishedPeriods();

  return (
    <>
      <JsonLd
        data={[
          {
            '@context': 'https://schema.org',
            '@type': 'Report',
            name: copy.title,
            description: copy.description,
            datePublished: payload.generatedAt,
            url: absoluteUrl(localePath(loc, '/rapport-marche')),
            inLanguage: loc,
            publisher: { '@type': 'Organization', name: 'Tivela Immobilier' }
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Tivela', item: absoluteUrl(localePath(loc)) },
              { '@type': 'ListItem', position: 2, name: copy.h1, item: absoluteUrl(localePath(loc, '/rapport-marche')) }
            ]
          }
        ]}
      />
      <article className="bg-[#FAF9F6] px-4 py-10 md:px-8 md:py-14">
        <div className="mx-auto max-w-[1180px]">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C5852]">{payload.period}</p>
          <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight md:text-5xl">{copy.h1}</h1>
          <p className="mt-3 max-w-2xl text-[#5C5852]">{copy.lead}</p>
          <p className="mt-3 text-sm text-[#5C5852]">{payload.notes[loc]}</p>
          {payload.zoneCount === 0 ? (
            <p className="mt-8 rounded-[24px] border border-[#E7E3DC] bg-white p-6 text-sm">{copy.empty}</p>
          ) : (
            <>
              <div className="mt-6 flex flex-wrap gap-3">
                <a href={`/api/rapport-marche/${payload.period}/pdf?locale=${loc}`} className="rounded-full bg-[#111111] px-4 py-2 text-sm font-semibold text-white">
                  {copy.pdf}
                </a>
                <Link href={`/rapport-marche/${payload.period}`} className="rounded-full border border-[#E7E3DC] bg-white px-4 py-2 text-sm font-semibold">
                  {payload.period}
                </Link>
              </div>
              <ZoneTable title={copy.morocco} locale={loc} rows={payload.morocco} />
              <ZoneTable title={copy.dubai} locale={loc} rows={payload.dubai} />
            </>
          )}
          <ReportSubscribeForm locale={loc} />
          {archives.length > 0 ? (
            <div className="mt-10">
              <h2 className="font-display text-2xl font-semibold">{copy.archives}</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {archives.map((item) => (
                  <li key={item}>
                    <Link href={`/rapport-marche/${item}`} className="rounded-full border border-[#E7E3DC] bg-white px-3 py-1.5 text-sm">
                      {item}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </article>
    </>
  );
}

function ZoneTable({
  title,
  locale,
  rows
}: {
  title: string;
  locale: 'fr' | 'en' | 'ar';
  rows: { slug: string; city: string; name: { fr: string; en: string; ar: string }; medianPricePerSqm: number; currency: string; sampleCount: number; yoyDeltaPct: number }[];
}) {
  return (
    <section className="mt-10">
      <h2 className="font-display text-2xl font-semibold">{title}</h2>
      <div className="mt-4 overflow-x-auto rounded-[24px] border border-[#E7E3DC] bg-white">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="border-b border-[#E7E3DC] text-start text-[#5C5852]">
              <th className="px-4 py-3 font-medium">Zone</th>
              <th className="px-4 py-3 font-medium">m²</th>
              <th className="px-4 py-3 font-medium">n</th>
              <th className="px-4 py-3 font-medium">YoY</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.slug} className="border-b border-[#E7E3DC] last:border-0">
                <td className="px-4 py-3">
                  <Link href={`/marche/${row.city}/${row.slug}`}>{row.name[locale]}</Link>
                </td>
                <td className="px-4 py-3 tabular-nums">
                  {formatNumber(Math.round(row.medianPricePerSqm), locale)} {row.currency}
                </td>
                <td className="px-4 py-3 tabular-nums">{formatNumber(row.sampleCount, locale)}</td>
                <td className="px-4 py-3 tabular-nums">{formatNumber(row.yoyDeltaPct, locale)} %</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
