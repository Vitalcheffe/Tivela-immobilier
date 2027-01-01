import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { DevelopmentCard } from '@/components/developments/DevelopmentCard';
import { loadDeveloperPublic } from '@/features/catalogue/load-programme';
import { asDevLocale } from '@/lib/dev-locale';
import { routing, type Locale } from '@/i18n/routing';
import { buildMetadata } from '@/lib/seo';

export const dynamicParams = true;
export const dynamic = 'force-dynamic';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const locKey = asDevLocale(locale);
  const data = await loadDeveloperPublic(slug);
  if (!data) notFound();
  return {
    ...buildMetadata({
      title: `${data.developer.name} — Tivela`,
      description: (data.developer.description[locKey] || data.developer.city).slice(0, 155),
      path: `/promoteurs/${slug}`,
      locale: locKey as Locale
    }),
    ...(data.fixture ? { robots: { index: false, follow: false } } : {})
  };
}

export default async function DeveloperPublicPage({
  params
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const locKey = asDevLocale(locale);
  setRequestLocale(locale);
  const data = await loadDeveloperPublic(slug);
  if (!data) notFound();
  const available = data.programmes.reduce((sum, item) => sum + (item.unitsAvailable ?? 0), 0);

  return (
    <main className="bg-[#FAF9F6] pb-24">
      {data.fixture ? (
        <p className="bg-[#111111] px-4 py-2 text-center text-xs font-semibold uppercase tracking-[0.16em] text-white">
          {locKey === 'en' ? 'Test fixture — not production' : locKey === 'ar' ? 'نموذج اختبار — ليس إنتاجاً' : 'Fixture de test — hors production'}
        </p>
      ) : null}
      <div className="mx-auto max-w-[1180px] px-4 py-12 md:px-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">
          {locKey === 'en' ? 'Developer' : locKey === 'ar' ? 'المطوّر' : 'Promoteur'}
        </p>
        <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight md:text-5xl">{data.developer.name}</h1>
        <p className="mt-3 text-sm text-[#5C5852]">
          {data.developer.city} · {data.programmes.length}{' '}
          {locKey === 'en' ? 'programmes' : locKey === 'ar' ? 'مشاريع' : 'programmes'}
          {available ? ` · ${available} ${locKey === 'en' ? 'lots available' : locKey === 'ar' ? 'وحدات متاحة' : 'lots disponibles'}` : ''}
        </p>
        {data.developer.description[locKey] ? <p className="mt-6 max-w-3xl text-base leading-8 text-[#5C5852]">{data.developer.description[locKey]}</p> : null}
        {data.developer.trackRecord.length > 0 ? (
          <ul className="mt-6 space-y-2 text-sm">
            {data.developer.trackRecord.map((item) => (
              <li key={item.year}>
                {item.year} · {item.label[locKey]}
              </li>
            ))}
          </ul>
        ) : null}
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {data.programmes.map((programme) => (
            <DevelopmentCard key={programme.slug} locale={locKey} programme={programme} />
          ))}
        </div>
        <p className="mt-10 text-sm">
          <Link href="/programmes" className="font-semibold underline-offset-4 hover:underline">
            {locKey === 'en' ? 'All programmes' : locKey === 'ar' ? 'كل المشاريع' : 'Tous les programmes'}
          </Link>
        </p>
      </div>
    </main>
  );
}
