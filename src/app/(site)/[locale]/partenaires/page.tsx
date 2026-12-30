import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { PartnerApply } from '@/components/partners/PartnerApply';
import { buildMetadata } from '@/lib/seo';
import type { Locale } from '@/i18n/routing';

const META = {
  fr: { title: 'Devenir partenaire fondateur — Tivela', description: 'Candidature agence ou promoteur pour rejoindre le catalogue Tivela au Maroc et aux Émirats.' },
  en: { title: 'Become a founding partner — Tivela', description: 'Agency or developer application to join the Tivela catalogue in Morocco and the UAE.' },
  ar: { title: 'كن شريكاً مؤسساً — تيڤيلا', description: 'طلب وكالة أو مطوّر للانضمام إلى كتالوج تيڤيلا في المغرب والإمارات.' }
} as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = (locale === 'en' || locale === 'ar' ? locale : 'fr') as Locale;
  return buildMetadata({ title: META[loc].title, description: META[loc].description, path: '/partenaires', locale: loc });
}

export default async function PartnersPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const loc = locale as 'fr' | 'en' | 'ar';
  return (
    <div className="mx-auto grid max-w-[1080px] gap-8 px-4 py-12 md:grid-cols-[0.9fr_1.1fr] md:px-8">
      <div>
        <span className="pill-peach">{loc === 'en' ? 'Founding partners' : loc === 'ar' ? 'شركاء مؤسسون' : 'Partenaires fondateurs'}</span>
        <h1 className="mt-4 font-display text-4xl font-medium tracking-tight">
          {loc === 'en' ? <>Fill the catalogue with <em className="font-editorial">real mandates</em></> : <>Remplir le catalogue avec de <em className="font-editorial">vrais mandats</em></>}
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted">
          {loc === 'en'
            ? 'The public catalogue stays empty until verified agencies and developers publish. This application enters the existing lead pipeline.'
            : 'Le catalogue public reste vide tant que des agences et promoteurs vérifiés ne publient pas. Cette candidature entre dans le pipeline de leads existant.'}
        </p>
      </div>
      <PartnerApply />
    </div>
  );
}
