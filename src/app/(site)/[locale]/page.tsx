import { setRequestLocale } from 'next-intl/server';
import { Hero } from '@/components/home/Hero';
import { PropertyCard } from '@/components/collection/PropertyCard';
import { FloorPlan } from '@/components/brand/FloorPlan';
import { getFeaturedProperties, getMarketSnapshots, getNeighborhoods, isSampleCatalog } from '@/lib/data';
import { Link } from '@/i18n/navigation';
import { SampleBanner } from '@/components/ui/SampleBanner';
import { ConvertedUnitPrice } from '@/components/ui/ConvertedUnitPrice';
import type { Locale } from '@/i18n/routing';

const COPY = {
  fr: {
    sample: 'Catalogue de démonstration — données d’exemple clairement identifiées.',
    featured: 'Sélection éditoriale',
    featuredSub: 'Biens photographiés, prix lisibles, une ligne de caractéristiques.',
    showcase: 'Le système d’exploitation des agences, visible avant connexion.',
    showcaseSub: 'Pipeline des affaires, plans et estimation — la profondeur produit de Tivela.',
    how: 'Comment Tivela fonctionne',
    steps: [
      ['01', 'Le vendeur publie', 'Photos réelles, caractéristiques et prix cible, en quelques minutes.'],
      ['02', 'Les agents proposent', 'Les agents indépendants envoient une proposition de représentation.'],
      ['03', 'Le vendeur choisit', 'Il compare les pitches, accepte un ou plusieurs agents, et suit les visites.'],
      ['04', 'L’acheteur visite', 'Catalogue, plans, estimation et prise de rendez-vous.']
    ],
    market: 'Intelligence marché',
    marketNote: 'Repères indicatifs, non contractuels.',
    crm: 'Ouvrir l’espace agence'
  },
  en: {
    sample: 'Demo catalog — sample data, clearly labeled.',
    featured: 'Editorial selection',
    featuredSub: 'Photographed homes, clear prices, one line of facts.',
    showcase: 'The agency operating system, visible before sign-in.',
    showcaseSub: 'Deals pipeline, plans and estimates — the product depth of Tivela.',
    how: 'How Tivela works',
    steps: [
      ['01', 'The seller lists', 'Real photos, key specs and a target price, in a few minutes.'],
      ['02', 'Agents pitch', 'Independent agents send a representation proposal.'],
      ['03', 'The seller chooses', 'They compare pitches, accept one or more agents, and track viewings.'],
      ['04', 'The buyer visits', 'Catalog, plans, estimate and viewing requests.']
    ],
    market: 'Market intelligence',
    marketNote: 'Indicative benchmarks, not contractual.',
    crm: 'Open the agency workspace'
  },
  ar: {
    sample: 'كتالوج تجريبي — بيانات نموذجية موسومة بوضوح.',
    featured: 'اختيار تحريري',
    featuredSub: 'عقارات مصوّرة وأسعار واضحة وسطر مواصفات واحد.',
    showcase: 'نظام تشغيل الوكالات، ظاهر قبل تسجيل الدخول.',
    showcaseSub: 'مسار الصفقات والمخططات والتقدير — عمق منتج Tivela.',
    how: 'كيف تعمل Tivela',
    steps: [
      ['01', 'البائع ينشر', 'صور حقيقية ومواصفات وسعر مستهدف خلال دقائق.'],
      ['02', 'الوكلاء يقترحون', 'وكلاء مستقلون يرسلون عرض تمثيل.'],
      ['03', 'البائع يختار', 'يقارن العروض ويقبل وكيلاً أو أكثر ويتابع الزيارات.'],
      ['04', 'المشتري يزور', 'الكتالوج والمخططات والتقدير وطلب الزيارة.']
    ],
    market: 'ذكاء السوق',
    marketNote: 'مؤشرات إرشادية وغير تعاقدية.',
    crm: 'فتح مساحة الوكالة'
  }
};

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const loc = locale as 'fr' | 'en' | 'ar';
  const t = COPY[loc];
  const [featured, snapshots, neighborhoods] = await Promise.all([
    getFeaturedProperties(),
    getMarketSnapshots(),
    getNeighborhoods()
  ]);
  const pulse = [
    { city: 'Casablanca', snap: snapshots.find((s) => s.id === 'm6') },
    { city: 'Marrakech', snap: snapshots.find((s) => s.id === 'm10') },
    { city: 'Dubai', snap: snapshots.find((s) => s.id === 'm1') }
  ];

  return (
    <>
      <SampleBanner show={isSampleCatalog()} label={t.sample} />
      <Hero neighborhoods={neighborhoods} />

      <section className="mx-auto max-w-[1440px] px-4 py-20 md:px-8">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-semibold tracking-tight">{t.featured}</h2>
            <p className="mt-2 text-sm text-muted">{t.featuredSub}</p>
          </div>
          <Link href="/collection" className="text-sm font-medium underline underline-offset-4">Catalogue</Link>
        </div>
        <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {featured.slice(0, 6).map((p) => <PropertyCard key={p.id} property={p} />)}
        </div>
      </section>

      <section className="overflow-hidden bg-surface py-20">
        <div className="mx-auto grid max-w-[1440px] items-center gap-12 px-4 md:px-8 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <h2 className="text-3xl font-semibold tracking-tight">{t.showcase}</h2>
            <p className="mt-3 max-w-md text-sm leading-6 text-muted">{t.showcaseSub}</p>
            <Link href="/workspace" className="btn-primary mt-6">{t.crm}</Link>
          </div>
          <div className="relative h-[420px]">
            <div className="absolute inset-x-6 top-8 rotate-[-8deg] rounded-[28px] border border-line bg-white p-4 shadow-lift">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-sm font-semibold">Deals pipeline</p>
                <span className="rounded-full bg-surface px-2 py-1 text-[11px]">Demo</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {['24.5M', '42', '12%'].map((v) => (
                  <div key={v} className="rounded-xl bg-surface p-3">
                    <p className="text-lg font-semibold">{v}</p>
                    <p className="text-[11px] text-muted">Indicatif</p>
                  </div>
                ))}
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <div className="overflow-hidden rounded-xl border border-line">
                  <FloorPlan label="Floor 1" />
                </div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/media/editorial/villa-pool-white.jpg" alt="" className="h-full min-h-[140px] w-full rounded-xl object-cover" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1440px] px-4 py-20 md:px-8">
        <h2 className="text-3xl font-semibold tracking-tight">{t.how}</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-4">
          {t.steps.map(([n, title, text]) => (
            <article key={n} className="rounded-2xl border border-line p-5">
              <p className="text-xs font-semibold tracking-widest text-muted">{n}</p>
              <h3 className="mt-3 text-lg font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted">{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-t border-line bg-surface py-16">
        <div className="mx-auto max-w-[1440px] px-4 md:px-8">
          <h2 className="text-2xl font-semibold">{t.market}</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {pulse.map((item) => (
              <div key={item.city} className="rounded-2xl border border-line bg-white p-5">
                <p className="text-sm text-muted">{item.city}</p>
                <p className="mt-2 text-2xl font-semibold">
                  {item.snap ? (
                    <ConvertedUnitPrice
                      amount={item.snap.value}
                      from={item.snap.unit.startsWith('AED') ? 'AED' : 'MAD'}
                      suffix={item.snap.unit.includes('sqft') ? ' / sqft' : ' / m²'}
                    />
                  ) : '—'}
                </p>
                <p className="mt-2 text-xs text-muted">{t.marketNote}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
