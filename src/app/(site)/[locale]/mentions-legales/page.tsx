import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { LegalDocument } from '@/components/legal/LegalDocument';
import { buildMetadata } from '@/lib/seo';
import type { Locale } from '@/i18n/routing';

const COPY = {
  fr: {
    title: 'Mentions légales',
    description: 'Mentions légales du site Tivela.ma.',
    sections: [
      { heading: 'Éditeur', body: 'Le site tivela.ma est édité sous le nom Tivela Immobilier. Aucun identifiant légal n’est publié tant qu’il n’a pas été fourni.' },
      { heading: 'Hébergement', body: 'Le site est servi par l’infrastructure de déploiement configurée pour tivela.ma. Les données de compte sont hébergées chez le prestataire d’authentification configuré.' },
      { heading: 'Contenu', body: 'Prix, rendements, échéanciers et estimations sont indicatifs et non contractuels. Une fiche n’est pas une offre de vente.' },
      { heading: 'Contact', body: 'Les demandes passent par le formulaire de contact ou l’espace partenaire. Aucune adresse postale n’est publiée tant qu’elle n’est pas fournie.' }
    ]
  },
  en: {
    title: 'Legal notice',
    description: 'Legal notice for tivela.ma.',
    sections: [
      { heading: 'Publisher', body: 'tivela.ma is published under the name Tivela Immobilier. No legal identifier is shown until it has been supplied.' },
      { heading: 'Hosting', body: 'The site is served by the deployment infrastructure configured for tivela.ma. Account data is hosted by the configured authentication provider.' },
      { heading: 'Content', body: 'Prices, yields, schedules and estimates are indicative and non-contractual. A listing is not an offer to sell.' },
      { heading: 'Contact', body: 'Requests go through the contact form or the partner desk. No postal address is published until it is supplied.' }
    ]
  },
  ar: {
    title: 'الإشارات القانونية',
    description: 'الإشارات القانونية لموقع tivela.ma.',
    sections: [
      { heading: 'الناشر', body: 'يُنشر موقع tivela.ma باسم Tivela Immobilier. لا يُعرض أي معرف قانوني قبل توفيره.' },
      { heading: 'الاستضافة', body: 'يُقدَّم الموقع عبر بنية النشر المعتمدة لـ tivela.ma. تُستضاف بيانات الحساب لدى مزود المصادقة المعتمد.' },
      { heading: 'المحتوى', body: 'الأسعار والعوائد والجداول والتقديرات إرشادية وغير تعاقدية. البطاقة ليست عرض بيع.' },
      { heading: 'التواصل', body: 'تمر الطلبات عبر نموذج التواصل أو مكتب الشركاء. لا يُنشر عنوان بريدي قبل توفيره.' }
    ]
  }
} as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = (locale === 'en' || locale === 'ar' ? locale : 'fr') as Locale;
  return buildMetadata({ title: `${COPY[loc].title} — Tivela`, description: COPY[loc].description, path: '/mentions-legales', locale: loc });
}

export default async function LegalPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const loc = (locale === 'en' || locale === 'ar' ? locale : 'fr') as 'fr' | 'en' | 'ar';
  setRequestLocale(loc);
  return <LegalDocument eyebrow="Tivela" title={COPY[loc].title} sections={[...COPY[loc].sections]} />;
}
