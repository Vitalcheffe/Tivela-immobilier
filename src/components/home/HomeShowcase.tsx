import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { GUIDES } from '@/data/guides';
import type { ZoneMedian } from '@/lib/data';
import { formatNumber } from '@/lib/currency';

/* ------------------------------------------------------------------ */
/* La vitrine de l'accueil : villes, marchés, outils, guides et         */
/* professionnels en grandes photographsies éditoriales. Les images    */
/* illustrent des lieux et un art de vivre ; elles ne représentent      */
/* jamais un bien à vendre.                                             */
/* ------------------------------------------------------------------ */

const COPY = {
  fr: {
    cities: 'Six villes, deux rives.',
    citiesLead: 'Les médianes de quartier publiées, ville par ville.',
    zones: 'quartiers publiés',
    soon: 'Premières médianes en cours de publication.',
    see: 'Découvrir',
    tools: 'Tout part d’ici.',
    toolsLead: 'Quatre outils, une seule source de chiffres.',
    programmes: 'Programmes neufs',
    programmesText: 'Plans, lots, paiement, chantier.',
    carte: 'Carte des prix',
    carteText: 'Les médianes quartier par quartier.',
    simulateur: 'Simulateur et frais',
    simulateurText: 'Crédit, capacité, coût réel.',
    estimation: 'Estimation',
    estimationText: 'Ce que vaut votre bien, honnêtement.',
    guides: 'Guides pour décider.',
    guidesLead: 'Frais, titres, charges : l’essentiel expliqué simplement.',
    reading: 'min',
    pros: 'Professionnels',
    prosLead: 'Publiez vos annonces et vos programmes, suivez vos leads, vendez.',
    agencies: 'Agences et agents',
    agenciesText: 'Espace agence, sièges, pipeline de leads.',
    developers: 'Promoteurs',
    developersText: 'Fiches programme, plans, suivi de chantier.'
  },
  en: {
    cities: 'Six cities, two shores.',
    citiesLead: 'Published neighbourhood medians, city by city.',
    zones: 'published neighbourhoods',
    soon: 'First medians being published.',
    see: 'Explore',
    tools: 'Everything starts here.',
    toolsLead: 'Four tools, one source of figures.',
    programmes: 'New-build programmes',
    programmesText: 'Plans, lots, payment, construction.',
    carte: 'Price map',
    carteText: 'Medians for every neighbourhood.',
    simulateur: 'Simulator and fees',
    simulateurText: 'Mortgage, capacity, true cost.',
    estimation: 'Valuation',
    estimationText: 'What your property is worth, honestly.',
    guides: 'Guides to decide.',
    guidesLead: 'Fees, titles, service charges: the essentials, simply explained.',
    reading: 'min',
    pros: 'Professionals',
    prosLead: 'Publish your listings and programmes, follow your leads, sell.',
    agencies: 'Agencies and agents',
    agenciesText: 'Agency workspace, seats, lead pipeline.',
    developers: 'Developers',
    developersText: 'Programme pages, plans, construction tracking.'
  },
  ar: {
    cities: 'ست مدن، ضفتان.',
    citiesLead: 'وسيطات الأحياء المنشورة، مدينة بمدينة.',
    zones: 'حي منشور',
    soon: 'أول وسيطات قيد النشر.',
    see: 'اكتشف',
    tools: 'كل شيء يبدأ هنا.',
    toolsLead: 'أربع أدوات، مصدر واحد للأرقام.',
    programmes: 'المشاريع الجديدة',
    programmesText: 'المخططات، الوحدات، الدفع، البناء.',
    carte: 'خريطة الأسعار',
    carteText: 'وسيطات كل حي.',
    simulateur: 'المحاكي والرسوم',
    simulateurText: 'القرض، القدرة، الكلفة الحقيقية.',
    estimation: 'التقدير',
    estimationText: 'قيمة عقارك بصدق.',
    guides: 'أدلة لاتخاذ القرار.',
    guidesLead: 'الرسوم، العقود، المصاريف: الأساسيات ببساطة.',
    reading: 'دقيقة',
    pros: 'المهنيون',
    prosLead: 'انشر إعلاناتك ومشاريعك، تابع عملاءك، بع.',
    agencies: 'الوكالات والوكلاء',
    agenciesText: 'مساحة الوكالة، المقاعد، مسار العملاء.',
    developers: 'المطوّرون',
    developersText: 'صفحات المشاريع، المخططات، متابعة البناء.'
  }
} as const;

const CITIES = [
  { slug: 'casablanca', fr: 'Casablanca', en: 'Casablanca', ar: 'الدار البيضاء', image: '/media/editorial/cities/casablanca-1200.avif' },
  { slug: 'marrakech', fr: 'Marrakech', en: 'Marrakech', ar: 'مراكش', image: '/media/editorial/morocco-palmeraie.jpg' },
  { slug: 'rabat', fr: 'Rabat', en: 'Rabat', ar: 'الرباط', image: '/media/editorial/cities/rabat-1200.avif' },
  { slug: 'tanger', fr: 'Tanger', en: 'Tangier', ar: 'طنجة', image: '/media/editorial/cities/tanger-1200.avif' },
  { slug: 'agadir', fr: 'Agadir', en: 'Agadir', ar: 'أكادير', image: '/media/editorial/cities/agadir-1200.avif' },
  { slug: 'dubai', fr: 'Dubaï', en: 'Dubai', ar: 'دبي', image: '/media/editorial/dubai-marina.jpg' }
] as const;

const GUIDE_IMAGES: Record<string, string> = {
  'frais-notaire-maroc-eviter-pieges': '/media/editorial/morocco-riad.webp',
  'verifier-titre-foncier-ancfcc-maroc': '/media/editorial/interior-kitchen-oak.jpg',
  'service-charges-dld-dubai-frais-caches': '/media/editorial/dubai-aerial.webp',
  'anti-fausses-annonces-trakheesi-madhmoun-eau': '/media/editorial/aerial-community.jpg',
  'golden-visa-eau-2m-aed-dubai-abu-dhabi-rak': '/media/editorial/dubai-skyline.jpg',
  'investir-maroc-vs-emirats-rendement-net-2026': '/media/editorial/villa-pool-terrace.webp'
};

function rangeOf(zones: ZoneMedian[]) {
  if (zones.length === 0) return null;
  const values = zones.map((zone) => zone.medianPricePerSqm).filter((value) => value > 0);
  if (values.length === 0) return null;
  return { min: Math.min(...values), max: Math.max(...values), currency: zones[0].currency };
}

const SCROLL = 'no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 md:mx-0 md:grid md:snap-none md:overflow-visible md:px-0';

export function HomeCityShowcase({ locale, zones }: { locale: 'fr' | 'en' | 'ar'; zones: ZoneMedian[] }) {
  const t = COPY[locale];
  return (
    <section className="pt-14 md:pt-24">
      <div className="mx-auto max-w-[1180px] px-4 md:px-8">
        <h2 className="font-display text-[1.9rem] font-semibold leading-tight tracking-tight md:text-4xl">{t.cities}</h2>
        <p className="mt-3 max-w-xl text-sm leading-6 text-[#5C5852] md:text-base">{t.citiesLead}</p>
      </div>
      <ul className={`mt-6 md:grid-cols-3 lg:grid-cols-6 ${SCROLL}`} aria-label={t.cities}>
        {CITIES.map((city) => {
          const range = rangeOf(zones.filter((zone) => zone.city === city.slug));
          const count = zones.filter((zone) => zone.city === city.slug).length;
          return (
            <li key={city.slug} className="w-[76vw] max-w-[340px] shrink-0 snap-start md:w-auto">
              <Link href={`/marche/${city.slug}`} className="group relative block aspect-[4/5] overflow-hidden rounded-[28px] bg-[#E9EEF2]">
                <Image src={city.image} alt="" fill sizes="(max-width: 767px) 76vw, (max-width: 1023px) 33vw, 16vw" className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]" />
                <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#0B141B]/90 from-0% via-[#0B141B]/35 via-45% to-[#0B141B]/0 to-70%" />
                <div className="absolute inset-x-0 bottom-0 p-4 text-white md:p-5">
                  <p className="font-display text-2xl font-semibold tracking-tight md:text-2xl">{city[locale]}</p>
                  <p className="mt-1 text-xs leading-5 text-white/85" dir="ltr">
                    {range
                      ? `${formatNumber(range.min, locale)} – ${formatNumber(range.max, locale)} ${range.currency}/m²`
                      : t.soon}
                  </p>
                  <p className="mt-0.5 text-[11px] text-white/70">
                    {count > 0 ? `${count} ${t.zones}` : '\u00a0'}
                  </p>
                  <span className="mt-3 inline-flex min-h-9 items-center gap-1.5 rounded-full bg-white/15 px-3 text-[12px] font-semibold backdrop-blur-sm">
                    {t.see}
                    <ArrowRight size={14} aria-hidden className="rtl:rotate-180" />
                  </span>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function HomeTools({ locale }: { locale: 'fr' | 'en' | 'ar' }) {
  const t = COPY[locale];
  const items = [
    { href: '/programmes', title: t.programmes, text: t.programmesText, image: '/media/editorial/villa-pool-modern.jpg' },
    { href: '/carte', title: t.carte, text: t.carteText, image: '/media/editorial/dubai-aerial.webp' },
    { href: '/simulateur', title: t.simulateur, text: t.simulateurText, image: '/media/editorial/interior-kitchen-luxe.jpg' },
    { href: '/estimation', title: t.estimation, text: t.estimationText, image: '/media/editorial/villa-dusk.jpg' }
  ];
  return (
    <section className="mx-auto max-w-[1180px] px-4 py-14 md:px-8 md:py-24">
      <h2 className="font-display text-[1.9rem] font-semibold leading-tight tracking-tight md:text-4xl">{t.tools}</h2>
      <p className="mt-3 max-w-xl text-sm leading-6 text-[#5C5852] md:text-base">{t.toolsLead}</p>
      <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        {items.map((item) => (
          <Link key={item.href} href={item.href} className="group relative block aspect-[4/5] overflow-hidden rounded-[24px] bg-[#E9EEF2]">
            <Image src={item.image} alt="" fill sizes="(max-width: 767px) 50vw, 25vw" className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]" />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#0B141B]/92 from-0% via-[#0B141B]/40 via-40% to-[#0B141B]/0 to-65%" />
            <div className="absolute inset-x-0 bottom-0 p-4 text-white">
              <span className="block text-[15px] font-semibold leading-snug md:text-base">{item.title}</span>
              <span className="mt-1 block text-xs leading-5 text-white/80">{item.text}</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function HomeGuides({ locale }: { locale: 'fr' | 'en' | 'ar' }) {
  const t = COPY[locale];
  const guides = GUIDES.slice(0, 3);
  return (
    <section className="border-y border-[#E7E3DC] bg-[#FAF9F6]">
      <div className="mx-auto max-w-[1180px] px-4 py-14 md:px-8 md:py-24">
        <h2 className="font-display text-[1.9rem] font-semibold leading-tight tracking-tight md:text-4xl">{t.guides}</h2>
        <p className="mt-3 max-w-xl text-sm leading-6 text-[#5C5852] md:text-base">{t.guidesLead}</p>
        <ul className={`mt-8 md:grid-cols-3 ${SCROLL}`}>
          {guides.map((guide) => (
            <li key={guide.slug} className="w-[82vw] max-w-[380px] shrink-0 snap-start md:w-auto">
              <Link href={`/guides/${guide.slug}`} className="group block overflow-hidden rounded-[24px] border border-[#E7E3DC] bg-white">
                <div className="relative aspect-[16/10] overflow-hidden bg-[#E9EEF2]">
                  <Image src={GUIDE_IMAGES[guide.slug] ?? '/media/editorial/interior-lounge.jpg'} alt="" fill sizes="(max-width: 767px) 82vw, 33vw" className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]" />
                </div>
                <div className="p-4 md:p-5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C5852]">
                    {guide.readingMinutes} {locale === 'ar' && guide.readingMinutes >= 3 && guide.readingMinutes <= 10 ? 'دقائق' : t.reading}
                  </p>
                  <h3 className="mt-2 text-lg font-semibold leading-snug">{guide.title[locale]}</h3>
                  <p className="mt-2 line-clamp-2 text-sm leading-6 text-[#5C5852]">{guide.dek[locale]}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function HomeProfessionals({ locale }: { locale: 'fr' | 'en' | 'ar' }) {
  const t = COPY[locale];
  const items = [
    { href: '/pour-agences', title: t.agencies, text: t.agenciesText, image: '/media/editorial/interior-lounge.jpg' },
    { href: '/pour-promoteurs', title: t.developers, text: t.developersText, image: '/media/editorial/villa-glass-dusk.jpg' }
  ];
  return (
    <section className="mx-auto max-w-[1180px] px-4 py-14 md:px-8 md:py-24">
      <h2 className="font-display text-[1.9rem] font-semibold leading-tight tracking-tight md:text-4xl">{t.pros}</h2>
      <p className="mt-3 max-w-xl text-sm leading-6 text-[#5C5852] md:text-base">{t.prosLead}</p>
      <div className="mt-8 grid gap-3 md:grid-cols-2 md:gap-4">
        {items.map((item) => (
          <Link key={item.href} href={item.href} className="group relative block aspect-[16/9] overflow-hidden rounded-[24px] bg-[#E9EEF2] md:aspect-[3/2]">
            <Image src={item.image} alt="" fill sizes="(max-width: 767px) 100vw, 50vw" className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]" />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#0B141B]/92 from-0% via-[#0B141B]/45 via-40% to-[#0B141B]/0 to-65%" />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5 text-white">
              <div>
                <span className="block font-display text-xl font-semibold tracking-tight md:text-2xl">{item.title}</span>
                <span className="mt-1 block text-sm text-white/80">{item.text}</span>
              </div>
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white/15 backdrop-blur-sm">
                <ArrowRight size={18} aria-hidden className="transition-transform duration-300 group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

