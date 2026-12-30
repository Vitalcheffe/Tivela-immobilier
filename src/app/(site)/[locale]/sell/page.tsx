import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { buildMetadata } from '@/lib/seo';
import type { Locale } from '@/i18n/routing';
import { SellClient } from './SellClient';

const META = {
  fr: {
    title: 'Publier un bien — mandat vendeur | Tivela Immobilier',
    description:
      'Publiez un mandat vendeur Tivela en trois étapes. Estimation indicative, photographie réelle, agents vérifiés au Maroc et aux Émirats Arabes Unis.'
  },
  en: {
    title: 'List a property — seller mandate | Tivela Immobilier',
    description:
      'Publish a Tivela seller mandate in three steps. Indicative estimate, real photography, verified agents across Morocco and the United Arab Emirates.'
  },
  ar: {
    title: 'انشر عقاراً — تفويض البائع | Tivela Immobilier',
    description:
      'انشر تفويض بائع لدى Tivela في ثلاث خطوات. تقدير إرشادي، تصوير حقيقي، ووكلاء معتمدون في المغرب والإمارات العربية المتحدة.'
  }
} as const;

function asLocale(locale: string): Locale {
  return locale === 'en' || locale === 'ar' ? locale : 'fr';
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = asLocale(locale);
  const copy = META[loc];
  return buildMetadata({
    title: copy.title,
    description: copy.description,
    path: '/sell',
    locale: loc
  });
}

export default async function SellPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(asLocale(locale));
  return <SellClient />;
}
