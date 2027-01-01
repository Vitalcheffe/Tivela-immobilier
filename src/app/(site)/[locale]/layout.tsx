import type { Metadata } from 'next';
import { routing } from '@/i18n/routing';
import { LocaleDocumentShell } from '@/components/layout/LocaleDocumentShell';
import { buildMetadata } from '@/lib/seo';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = locale === 'en' || locale === 'ar' ? locale : 'fr';
  const copy = {
    fr: {
      title: 'Tivela Immobilier — marché Maroc ↔ Émirats Arabes Unis',
      description:
        'Marché Maroc ↔ Émirats : médianes publiées, frais et catalogue réel uniquement.'
    },
    en: {
      title: 'Tivela Immobilier — Morocco ↔ United Arab Emirates market',
      description:
        'Morocco ↔ UAE market: published medians, fees, and listings only when a real mandate exists.'
    },
    ar: {
      title: 'تيڤيلا العقارية — سوق المغرب ↔ الإمارات العربية المتحدة',
      description:
        'قراءة السوق وتكلفة الاقتناء ووسطاء المناطق بين المغرب والإمارات السبع. أسعار استرشادية، ولا يظهر الكتالوج إلا عند نشر تفويض حقيقي.'
    }
  } as const;
  return buildMetadata({
    title: copy[loc].title,
    description: copy[loc].description,
    path: '',
    locale: loc
  });
}

export default async function SiteLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return <LocaleDocumentShell locale={locale}>{children}</LocaleDocumentShell>;
}
