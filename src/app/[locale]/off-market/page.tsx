import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { OffMarketExperience } from '@/components/offmarket/OffMarketExperience';
import { offMarketCopy } from '@/components/offmarket/copy';
import { asOffMarketLocale } from '@/components/offmarket/locale';
import { exceptionDossiersFrom } from '@/components/offmarket/adapter';
import { JsonLd } from '@/components/ui/JsonLd';
import { getProperties } from '@/lib/data';
import { routing, type Locale } from '@/i18n/routing';
import { breadcrumbJsonLd, buildFaqJsonLd, buildMetadata, localePath } from '@/lib/seo';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = asOffMarketLocale(locale);
  const copy = offMarketCopy(loc);
  return buildMetadata({
    title: copy.metaTitle,
    description: copy.metaDescription,
    path: '/off-market',
    locale: loc as Locale,
    ogImage: '/media/editorial/villa-pool-white.jpg'
  });
}

export default async function OffMarketPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const loc = asOffMarketLocale(locale);
  const copy = offMarketCopy(loc);
  setRequestLocale(locale);
  // Dossiers réels uniquement : properties status='exception', is_demo=false
  // exclu par getProperties(). Aucun dossier en base aujourd'hui → coffre vide
  // avec mécanisme + qualification, aucune fiche fabriquée.
  const properties = await getProperties();
  const dossiers = exceptionDossiersFrom(properties);

  return (
    <>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: 'Tivela', url: localePath(loc) },
            { name: copy.breadcrumb, url: localePath(loc, '/off-market') }
          ]),
          buildFaqJsonLd(copy.faqs.map((faq) => ({ question: faq.q, answer: faq.a })))
        ]}
      />
      <OffMarketExperience locale={loc} dossiers={dossiers} />
    </>
  );
}
