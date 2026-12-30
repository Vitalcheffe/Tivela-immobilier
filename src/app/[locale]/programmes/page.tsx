import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { DevelopmentsHub } from '@/components/developments/DevelopmentsHub';
import { HUB_COPY } from '@/components/developments/copy';
import { asDevLocale } from '@/lib/dev-locale';
import { JsonLd } from '@/components/ui/JsonLd';
import { getDeveloperProjects } from '@/lib/data';
import { routing, type Locale } from '@/i18n/routing';
import { absoluteUrl, breadcrumbJsonLd, buildMetadata, localePath } from '@/lib/seo';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const locKey = asDevLocale(locale);
  return buildMetadata({
    title: HUB_COPY[locKey].metaTitle,
    description: HUB_COPY[locKey].metaDescription,
    path: '/programmes',
    locale: locKey as Locale
  });
}

export default async function ProgrammesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const locKey = asDevLocale(locale);
  setRequestLocale(locale);
  const t = HUB_COPY[locKey];
  const projects = await getDeveloperProjects();

  return (
    <>
      <JsonLd
        data={[
          {
            '@context': 'https://schema.org',
            '@type': 'ItemList',
            name: t.metaTitle,
            numberOfItems: projects.length,
            itemListElement: projects.map((project, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              url: absoluteUrl(localePath(locKey, `/programmes/${project.slug}`)),
              name: project.title
            }))
          },
          breadcrumbJsonLd([
            { name: 'Tivela', url: localePath(locKey) },
            { name: locKey === 'ar' ? 'المشاريع' : 'Programmes', url: localePath(locKey, '/programmes') }
          ])
        ]}
      />
      <header className="px-4 pt-4 md:px-8">
        <div className="mx-auto max-w-[1180px] rounded-[32px] border border-[#E7E3DC] bg-white px-6 py-12 md:px-10">
          <p className="eyebrow">{t.eyebrow}</p>
          <h1 className="mt-3 max-w-3xl font-display text-4xl font-semibold tracking-tight md:text-5xl">{t.title}</h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted">{t.intro}</p>
        </div>
      </header>
      <div className="mx-auto max-w-[1180px] px-4 py-10 md:px-8">
        <DevelopmentsHub locale={locKey} projects={projects} />
      </div>
    </>
  );
}
