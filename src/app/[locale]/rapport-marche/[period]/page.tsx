import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { generateAndStoreReport, getPublishedReport } from '@/features/market-report/store';
import { currentPeriod } from '@/features/market-data/stats';
import { JsonLd } from '@/components/ui/JsonLd';
import { formatNumber } from '@/lib/currency';
import { absoluteUrl, buildMetadata, localePath } from '@/lib/seo';
import type { Locale } from '@/i18n/routing';

function asLocale(locale: string): 'fr' | 'en' | 'ar' {
  return locale === 'en' || locale === 'ar' ? locale : 'fr';
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: string; period: string }>;
}): Promise<Metadata> {
  const { locale, period } = await params;
  const loc = asLocale(locale);
  const title =
    loc === 'en' ? `Tivela market report ${period}` : loc === 'ar' ? `تقرير سوق Tivela ${period}` : `Rapport marché Tivela ${period}`;
  return buildMetadata({
    title,
    description: title,
    path: `/rapport-marche/${period}`,
    locale: loc
  });
}

export default async function RapportPeriodPage({
  params
}: {
  params: Promise<{ locale: string; period: string }>;
}) {
  const { locale, period } = await params;
  if (!/^\d{4}-\d{2}$/.test(period)) notFound();
  const loc = asLocale(locale);
  setRequestLocale(loc as Locale);
  const stored = await getPublishedReport(period);
  const payload = stored ?? (period === currentPeriod() ? await generateAndStoreReport(period) : null);
  if (!payload) notFound();

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'Report',
          name: `Tivela ${period}`,
          datePublished: payload.generatedAt,
          url: absoluteUrl(localePath(loc, `/rapport-marche/${period}`))
        }}
      />
      <article className="bg-[#FAF9F6] px-4 py-10 md:px-8">
        <div className="mx-auto max-w-[1180px]">
          <Link href="/rapport-marche" className="text-sm underline">
            {loc === 'en' ? 'All reports' : loc === 'ar' ? 'كل التقارير' : 'Tous les rapports'}
          </Link>
          <h1 className="mt-4 font-display text-4xl font-semibold">{period}</h1>
          <p className="mt-3 text-sm text-[#5C5852]">{payload.notes[loc]}</p>
          <a href={`/api/rapport-marche/${period}/pdf?locale=${loc}`} className="mt-4 inline-flex rounded-full bg-[#111111] px-4 py-2 text-sm font-semibold text-white">
            PDF
          </a>
          <ul className="mt-8 space-y-2 text-sm">
            {[...payload.morocco, ...payload.dubai].map((row) => (
              <li key={row.slug} className="flex justify-between gap-3 border-b border-[#E7E3DC] py-2">
                <Link href={`/marche/${row.city}/${row.slug}`}>{row.name[loc]}</Link>
                <span className="tabular-nums">
                  {formatNumber(Math.round(row.medianPricePerSqm), loc)} {row.currency}/m² · n={row.sampleCount}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </article>
    </>
  );
}
