import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { DevelopmentsHub } from '@/components/developments/DevelopmentsHub';
import { HUB_COPY } from '@/components/developments/copy';
import { asDevLocale } from '@/components/developments/plan-math';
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
  // Programmes réels uniquement (developer_projects is_demo=false).
  // Base vide aujourd'hui → le hub affiche son état vide guidé promoteur.
  const projects = await getDeveloperProjects();

  const itemList = {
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
  };

  return (
    <>
      <JsonLd
        data={[
          itemList,
          breadcrumbJsonLd([
            { name: 'Tivela', url: localePath(locKey) },
            { name: locKey === 'ar' ? 'المشاريع' : locKey === 'en' ? 'Programmes' : 'Programmes', url: localePath(locKey, '/programmes') }
          ])
        ]}
      />
      <div className="border-b border-line bg-surface">
        <div className="mx-auto max-w-site px-4 py-12 md:px-6 md:py-16">
          <p className="eyebrow">{t.eyebrow}</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight md:text-5xl">{t.title}</h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted">{t.intro}</p>
        </div>
      </div>
      <div className="mx-auto max-w-site px-4 py-10 md:px-6">
        <DevelopmentsHub locale={locKey} projects={projects} />
      </div>
    </>
  );
}
