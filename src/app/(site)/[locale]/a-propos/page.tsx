import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { LegalDocument } from '@/components/legal/LegalDocument';
import { buildMetadata } from '@/lib/seo';
import type { Locale } from '@/i18n/routing';

const COPY = {
  fr: {
    title: 'À propos de Tivela',
    description: 'Tivela lit le marché immobilier entre le Maroc et les Émirats, sans inventer de stock.',
    sections: [
      { heading: 'Le corridor', body: 'Tivela lit le marché entre le Maroc et les Émirats Arabes Unis. Les villes marocaines nommées sont Casablanca, Bouskoura, Marrakech, Rabat, Tanger et Agadir. Les sept émirats sont des places navigables ; les médianes publiées existent aujourd’hui surtout à Dubaï.' },
      { heading: 'Ce qui est publié', body: 'Les annonces et programmes n’apparaissent que lorsqu’un mandat réel est en ligne. Les médianes de zone sont des estimations Tivela, indicatives et non contractuelles.' },
      { heading: 'Ce que Tivela ne fait pas', body: 'Tivela n’invente pas de volume, de témoignage ou d’identifiant légal. Un état vide reste visible tant que le catalogue est vide.' }
    ]
  },
  en: {
    title: 'About Tivela',
    description: 'Tivela reads the property market between Morocco and the UAE without inventing inventory.',
    sections: [
      { heading: 'The corridor', body: 'Tivela reads the market between Morocco and the United Arab Emirates. Named Moroccan cities are Casablanca, Bouskoura, Marrakech, Rabat, Tangier and Agadir. All seven emirates are navigable places; published medians are currently concentrated in Dubai.' },
      { heading: 'What is published', body: 'Listings and programmes appear only when a real mandate is online. Zone medians are Tivela estimates, indicative and non-contractual.' },
      { heading: 'What Tivela does not do', body: 'Tivela does not invent volume, testimonials or legal identifiers. An empty state stays visible while the catalogue is empty.' }
    ]
  },
  ar: {
    title: 'عن تيڤيلا',
    description: 'تقرأ تيڤيلا سوق العقار بين المغرب والإمارات دون اختلاق مخزون.',
    sections: [
      { heading: 'الممر', body: 'تقرأ تيڤيلا السوق بين المغرب والإمارات العربية المتحدة. المدن المغربية المذكورة هي الدار البيضاء وبوسكورة ومراكش والرباط وطنجة وأكادير. الإمارات السبع أماكن قابلة للتصفح، والوسطاء المنشورة اليوم مركّزة في دبي.' },
      { heading: 'ما يُنشر', body: 'لا تظهر الإعلانات والمشاريع إلا عند وجود تفويض حقيقي. وسطاء المناطق تقديرات تيڤيلا، إرشادية وغير تعاقدية.' },
      { heading: 'ما لا تفعله تيڤيلا', body: 'لا تختلق تيڤيلا حجماً أو شهادة أو معرفاً قانونياً. تبقى الحالة الفارغة ظاهرة ما دام الكتالوج فارغاً.' }
    ]
  }
} as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = (locale === 'en' || locale === 'ar' ? locale : 'fr') as Locale;
  return buildMetadata({ title: `${COPY[loc].title} — Tivela`, description: COPY[loc].description, path: '/a-propos', locale: loc });
}

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const loc = (locale === 'en' || locale === 'ar' ? locale : 'fr') as 'fr' | 'en' | 'ar';
  setRequestLocale(loc);
  return <LegalDocument eyebrow="Tivela" title={COPY[loc].title} sections={[...COPY[loc].sections]} />;
}
