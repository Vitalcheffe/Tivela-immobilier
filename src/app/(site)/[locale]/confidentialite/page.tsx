import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { LegalDocument } from '@/components/legal/LegalDocument';
import { buildMetadata } from '@/lib/seo';
import type { Locale } from '@/i18n/routing';

const COPY = {
  fr: {
    title: 'Confidentialité',
    description: 'Politique de confidentialité de Tivela.',
    sections: [
      { heading: 'Données collectées', body: 'Tivela collecte les informations que vous envoyez : nom, email, téléphone, message, et les données de compte si vous créez un accès. Les favoris peuvent rester sur l’appareil.' },
      { heading: 'Finalités', body: 'Ces données servent à répondre à une demande, ouvrir un espace, et alerter l’équipe lorsqu’un lead est créé. Elles ne sont pas revendues.' },
      { heading: 'Mesure', body: 'Des événements first-party peuvent enregistrer une vue de fiche ou un favori, sans revendre le profil.' },
      { heading: 'Vos droits', body: 'Vous pouvez demander l’accès, la correction ou la suppression des données vous concernant via le formulaire de contact.' }
    ]
  },
  en: {
    title: 'Privacy',
    description: 'Tivela privacy policy.',
    sections: [
      { heading: 'Data collected', body: 'Tivela collects what you send: name, email, phone, message, and account data if you create access. Saved homes may stay on the device.' },
      { heading: 'Purposes', body: 'This data is used to answer a request, open a workspace, and alert the team when a lead is created. It is not sold.' },
      { heading: 'Measurement', body: 'First-party events may record a listing view or a saved home, without selling the profile.' },
      { heading: 'Your rights', body: 'You may request access, correction or deletion of your data through the contact form.' }
    ]
  },
  ar: {
    title: 'الخصوصية',
    description: 'سياسة خصوصية تيڤيلا.',
    sections: [
      { heading: 'البيانات المجموعة', body: 'تجمع تيڤيلا ما ترسله: الاسم والبريد والهاتف والرسالة وبيانات الحساب إن أنشأت دخولاً. قد تبقى المفضلة على الجهاز.' },
      { heading: 'الغايات', body: 'تُستخدم هذه البيانات للرد على طلب وفتح مساحة وتنبيه الفريق عند إنشاء عميل محتمل. لا تُباع.' },
      { heading: 'القياس', body: 'قد تسجّل أحداث داخلية مشاهدة بطاقة أو حفظ عقار دون بيع الملف.' },
      { heading: 'حقوقك', body: 'يمكنك طلب الاطلاع أو التصحيح أو الحذف عبر نموذج التواصل.' }
    ]
  }
} as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = (locale === 'en' || locale === 'ar' ? locale : 'fr') as Locale;
  return buildMetadata({ title: `${COPY[loc].title} — Tivela`, description: COPY[loc].description, path: '/confidentialite', locale: loc });
}

export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const loc = (locale === 'en' || locale === 'ar' ? locale : 'fr') as 'fr' | 'en' | 'ar';
  setRequestLocale(loc);
  return <LegalDocument eyebrow="Tivela" title={COPY[loc].title} sections={[...COPY[loc].sections]} />;
}
