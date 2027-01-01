import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { GoldenVisaChecker } from '@/features/invest/GoldenVisaChecker';
import { GoldenVisaMeter } from '@/components/arguments/GoldenVisaMeter';
import { JsonLd } from '@/components/ui/JsonLd';
import { getSupabase } from '@/lib/data';
import { absoluteUrl, buildMetadata, localePath } from '@/lib/seo';
import type { Locale } from '@/i18n/routing';

const COPY = {
  fr: {
    title: 'Golden Visa Dubaï et résidence par investissement — Tivela',
    description: 'Vérificateur d’éligibilité Golden Visa (seuil ICP 2 000 000 AED) et résidence propriétaire. Programmes publiés uniquement.',
    h1: 'Golden Visa et résidence',
    lead: 'Le seuil de 2 000 000 AED vient de l’ICP. Tivela ne délivre aucun visa. Les programmes listés sont uniquement ceux publiés sur le catalogue.'
  },
  en: {
    title: 'Dubai Golden Visa and residence by investment — Tivela',
    description: 'Eligibility checker for the Golden Visa (ICP threshold AED 2,000,000) and property-owner residence. Published programmes only.',
    h1: 'Golden Visa and residence',
    lead: 'The AED 2,000,000 threshold comes from ICP. Tivela issues no visa. Listed programmes are only those published in the catalogue.'
  },
  ar: {
    title: 'الإقامة الذهبية في دبي والإقامة عبر الاستثمار — Tivela',
    description: 'أداة أهلية الإقامة الذهبية (عتبة ICP مليونا درهم) وإقامة مالك العقار. البرامج المنشورة فقط.',
    h1: 'الإقامة الذهبية والإقامة',
    lead: 'عتبة مليوني درهم صادرة عن الهيئة الاتحادية. Tivela لا تصدر أي تأشيرة. البرامج المعروضة هي المنشورة في الدليل فقط.'
  }
} as const;

function asLocale(locale: string): 'fr' | 'en' | 'ar' {
  return locale === 'en' || locale === 'ar' ? locale : 'fr';
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = asLocale(locale);
  const { findUniversePage } = await import('@/lib/search-universe/catalog');
  const { universeMetadataFor } = await import('@/lib/search-universe/resolve');
  if (findUniversePage(locale, '/golden-visa')) return universeMetadataFor(locale, '/golden-visa');
  return buildMetadata({ title: COPY[loc].title, description: COPY[loc].description, path: '/golden-visa', locale: loc });
}

export default async function GoldenVisaPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const loc = asLocale(locale);
  setRequestLocale(loc as Locale);
  const copy = COPY[loc];
  const supabase = getSupabase();
  const { data } = supabase ? await supabase.from('golden_visa_programmes').select('*') : { data: [] };
  const programmes = ((data ?? []) as Array<Record<string, unknown>>).map((row) => ({
    slug: String(row.slug),
    title: String(loc === 'en' ? row.title_en : loc === 'ar' ? row.title_ar : row.title_fr),
    priceFromAed: row.price_from_aed == null ? null : Number(row.price_from_aed)
  }));

  return (
    <>
      <JsonLd
        data={[
          {
            '@context': 'https://schema.org',
            '@type': 'WebPage',
            name: copy.title,
            description: copy.description,
            url: absoluteUrl(localePath(loc, '/golden-visa')),
            inLanguage: loc
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Tivela', item: absoluteUrl(localePath(loc)) },
              { '@type': 'ListItem', position: 2, name: copy.h1, item: absoluteUrl(localePath(loc, '/golden-visa')) }
            ]
          }
        ]}
      />
      <div className="bg-[#FAF9F6] px-4 py-10 md:px-8 md:py-14">
        <div className="mx-auto max-w-[1180px]">
          <h1 className="font-display text-4xl font-semibold tracking-tight md:text-5xl">{copy.h1}</h1>
          <p className="mt-3 max-w-2xl text-[#5C5852]">{copy.lead}</p>
          <div className="mt-8">
            <GoldenVisaMeter locale={loc} compact />
          </div>
          <div className="mt-8">
            <GoldenVisaChecker locale={loc} programmes={programmes} />
          </div>
        </div>
      </div>
    </>
  );
}
