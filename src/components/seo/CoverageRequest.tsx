import { Link } from '@/i18n/navigation';
import { placeCountry, placeLabel } from '@/lib/place-labels';

const COPY = {
  fr: {
    eyebrow: 'Couverture',
    title: (city: string) => `${city} est une place suivie.`,
    lead: (city: string) =>
      `Aucune médiane publiée n’est encore disponible pour ${city}. Tivela n’invente ni prix, ni rendement, ni stock. Vous pouvez demander une alerte dès qu’une zone sourcée est publiée.`,
    alert: 'Créer une alerte',
    contact: 'Demander la couverture',
    guides: 'Lire les guides marché Maroc',
    map: 'Ouvrir la carte'
  },
  en: {
    eyebrow: 'Coverage',
    title: (city: string) => `${city} is a tracked place.`,
    lead: (city: string) =>
      `No published median is available yet for ${city}. Tivela does not invent a price, a yield or inventory. You can ask for an alert when a sourced zone is published.`,
    alert: 'Create an alert',
    contact: 'Request coverage',
    guides: 'Read Morocco market guides',
    map: 'Open the map'
  },
  ar: {
    eyebrow: 'التغطية',
    title: (city: string) => `${city} مكان متابَع.`,
    lead: (city: string) =>
      `لا يتوفر بعد وسيط منشور لـ ${city}. لا تختلق تيڤيلا سعراً ولا عائداً ولا مخزوناً. يمكن طلب تنبيه عند نشر منطقة موثّقة.`,
    alert: 'إنشاء تنبيه',
    contact: 'طلب التغطية',
    guides: 'قراءة أدلة سوق المغرب',
    map: 'فتح الخريطة'
  }
} as const;

export function CoverageRequest({ locale, city }: { locale: 'fr' | 'en' | 'ar'; city: string }) {
  const copy = COPY[locale];
  const label = placeLabel(city, locale);
  const country = placeCountry(city);
  return (
    <main className="mx-auto max-w-[880px] px-4 py-16 md:px-8">
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C5852]">{copy.eyebrow}</p>
      <h1 className="mt-4 font-display text-4xl tracking-tight">{copy.title(label)}</h1>
      <p className="mt-4 max-w-2xl text-sm leading-7 text-[#5C5852]">{copy.lead(label)}</p>
      <p className="mt-3 text-xs uppercase tracking-[0.14em] text-[#5C5852]">
        {country === 'AE' ? (locale === 'en' ? 'United Arab Emirates' : locale === 'ar' ? 'الإمارات العربية المتحدة' : 'Émirats Arabes Unis') : locale === 'en' ? 'Morocco' : locale === 'ar' ? 'المغرب' : 'Maroc'}
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/collection" className="inline-flex min-h-11 items-center rounded-full bg-[#111111] px-4 text-sm font-semibold text-white">
          {copy.alert}
        </Link>
        <Link href="/contact" className="inline-flex min-h-11 items-center rounded-full border border-[#E7E3DC] px-4 text-sm font-semibold">
          {copy.contact}
        </Link>
        <Link href="/marche" className="inline-flex min-h-11 items-center rounded-full border border-[#E7E3DC] px-4 text-sm font-semibold">
          {copy.guides}
        </Link>
        <Link href="/carte" className="inline-flex min-h-11 items-center rounded-full border border-[#E7E3DC] px-4 text-sm font-semibold">
          {copy.map}
        </Link>
      </div>
    </main>
  );
}
