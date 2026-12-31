import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { JsonLd } from '@/components/ui/JsonLd';
import { buildMetadata, breadcrumbJsonLd, localePath } from '@/lib/seo';
import type { Locale } from '@/i18n/routing';

const COPY = {
  fr: {
    title: 'Dakhla — Tivela Immobilier',
    description:
      'Tivela ne publie pas de catalogue ni de médiane à Dakhla. Cette page répond à la recherche Dakhla et renvoie vers les guides marché Maroc.',
    h1: 'Dakhla n’est pas un marché publié chez Tivela.',
    lead: 'Les anciennes pages tourisme de Dakhla ne décrivent plus le produit. Tivela lit aujourd’hui le marché immobilier entre le Maroc et les Émirats Arabes Unis. Aucun bien, programme ou prix au m² n’est inventé pour Dakhla.',
    guides: 'Guides marché Maroc',
    casa: 'Prix à Casablanca',
    contact: 'Demander une couverture Dakhla'
  },
  en: {
    title: 'Dakhla — Tivela Immobilier',
    description:
      'Tivela publishes no Dakhla catalogue or median. This page answers Dakhla search demand and links to Morocco market guides.',
    h1: 'Dakhla is not a published Tivela market.',
    lead: 'The old Dakhla tourism pages no longer describe the product. Tivela now reads the property market between Morocco and the United Arab Emirates. No listing, programme or price per m² is invented for Dakhla.',
    guides: 'Morocco market guides',
    casa: 'Casablanca prices',
    contact: 'Request Dakhla coverage'
  },
  ar: {
    title: 'الداخلة — تيڤيلا العقارية',
    description: 'لا تنشر تيڤيلا كتالوجًا ولا وسيطًا في الداخلة. تجيب هذه الصفحة عن بحث الداخلة وتحيل إلى أدلة سوق المغرب.',
    h1: 'الداخلة ليست سوقًا منشورًا لدى تيڤيلا.',
    lead: 'صفحات السياحة القديمة للداخلة لم تعد تصف المنتج. تقرأ تيڤيلا اليوم سوق العقار بين المغرب والإمارات العربية المتحدة. لا يُختلق أي عقار أو مشروع أو سعر للمتر في الداخلة.',
    guides: 'أدلة سوق المغرب',
    casa: 'أسعار الدار البيضاء',
    contact: 'طلب تغطية الداخلة'
  }
} as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = (locale === 'en' || locale === 'ar' ? locale : 'fr') as Locale;
  return buildMetadata({
    title: COPY[loc].title,
    description: COPY[loc].description,
    path: '/dakhla',
    locale: loc
  });
}

export default async function DakhlaPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const loc = (locale === 'en' || locale === 'ar' ? locale : 'fr') as 'fr' | 'en' | 'ar';
  setRequestLocale(loc);
  const copy = COPY[loc];
  return (
    <main className="mx-auto max-w-[880px] px-4 py-16 md:px-8">
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Tivela', url: localePath(loc) },
          { name: 'Dakhla', url: localePath(loc, '/dakhla') }
        ])}
      />
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C5852]">Dakhla</p>
      <h1 className="mt-4 font-display text-4xl tracking-tight">{copy.h1}</h1>
      <p className="mt-4 max-w-2xl text-sm leading-7 text-[#5C5852]">{copy.lead}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/marche" className="inline-flex min-h-11 items-center rounded-full bg-[#111111] px-4 text-sm font-semibold text-white">
          {copy.guides}
        </Link>
        <Link href="/marche/casablanca" className="inline-flex min-h-11 items-center rounded-full border border-[#E7E3DC] px-4 text-sm font-semibold">
          {copy.casa}
        </Link>
        <Link href="/contact" className="inline-flex min-h-11 items-center rounded-full border border-[#E7E3DC] px-4 text-sm font-semibold">
          {copy.contact}
        </Link>
      </div>
    </main>
  );
}
