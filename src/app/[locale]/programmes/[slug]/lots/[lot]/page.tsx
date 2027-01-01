import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { LotExperience } from '@/features/catalogue/LotExperience';
import { loadCatalogueProgramme } from '@/features/catalogue/load-programme';
import { asDevLocale } from '@/lib/dev-locale';
import { programmeTitle } from '@/lib/programmes';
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
  params: Promise<{ locale: string; slug: string; lot: string }>;
}): Promise<Metadata> {
  const { locale, slug, lot } = await params;
  const locKey = asDevLocale(locale);
  const bundle = await loadCatalogueProgramme(slug);
  const code = decodeURIComponent(lot);
  const unit = bundle?.immersive.lots.find((item) => item.code === code);
  if (!bundle || !unit) notFound();
  return {
    ...buildMetadata({
      title: `${unit.code} · ${programmeTitle(bundle.programme, locKey)} — Tivela`,
      description: `${unit.code} · ${bundle.programme.city}`.slice(0, 155),
      path: `/programmes/${slug}/lots/${encodeURIComponent(unit.code)}`,
      locale: locKey as Locale,
      ogImage: unit.plan_image_url || bundle.programme.coverSrc
    }),
    ...(bundle.fixture ? { robots: { index: false, follow: false } } : {})
  };
}

export default async function ProgrammeLotPage({
  params
}: {
  params: Promise<{ locale: string; slug: string; lot: string }>;
}) {
  const { locale, slug, lot } = await params;
  const locKey = asDevLocale(locale);
  setRequestLocale(locale);
  const bundle = await loadCatalogueProgramme(slug);
  const code = decodeURIComponent(lot);
  const unit = bundle?.immersive.lots.find((item) => item.code === code);
  if (!bundle || !unit) notFound();
  return <LotExperience locale={locKey} bundle={bundle} lot={unit} />;
}
