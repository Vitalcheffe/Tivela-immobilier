import { HeroFilm } from './HeroFilm';
import { HeroSearch, type HeroZone } from './HeroSearch';
import type { ResolvedHeroClip } from '@/lib/home/hero-clips';
import { Link } from '@/i18n/navigation';

/* ------------------------------------------------------------------ */
/* Hero de l'accueil : une vraie vidéo plein écran, un message fort,    */
/* une recherche. Rien ne bouge tout seul, rien n'est collé à l'écran : */
/* la section occupe le premier écran puis se laisse faire défiler.    */
/* ------------------------------------------------------------------ */

const COPY = {
  fr: {
    eyebrow: 'Tivela Immobilier · Maroc ↔ Émirats',
    title: 'Acheter au Maroc et à Dubaï, en toute clarté.',
    lead: 'Prix de quartier publiés, coût réel de l’achat, programmes neufs et un conseiller qui ne répond qu’avec nos données.',
    search: 'Ville, quartier ou budget',
    neuf: 'Programmes neufs',
    carte: 'Carte des prix',
    skip: 'Passer au contenu'
  },
  en: {
    eyebrow: 'Tivela Immobilier · Morocco ↔ UAE',
    title: 'Buy in Morocco and Dubai, with total clarity.',
    lead: 'Published neighbourhood prices, the true cost of buying, new-build programmes and an advisor that only answers from our data.',
    search: 'City, neighbourhood or budget',
    neuf: 'New-build programmes',
    carte: 'Price map',
    skip: 'Skip to content'
  },
  ar: {
    eyebrow: 'تيڤيلا العقارية · المغرب ↔ الإمارات',
    title: 'اشترِ في المغرب ودبي بكل وضوح.',
    lead: 'أسعار الأحياء المنشورة، الكلفة الحقيقية للشراء، مشاريع جديدة، ومستشار لا يجيب إلا من بياناتنا.',
    search: 'مدينة أو حي أو ميزانية',
    neuf: 'المشاريع الجديدة',
    carte: 'خريطة الأسعار',
    skip: 'تخطَّ إلى المحتوى'
  }
} as const;

export function HomeHero({ locale, clip, zones }: { locale: 'fr' | 'en' | 'ar'; clip: ResolvedHeroClip; zones: HeroZone[] }) {
  const t = COPY[locale];
  const alt = clip.alt[locale];
  return (
    <section className="relative isolate flex min-h-[100svh] flex-col justify-end overflow-hidden bg-[#0E1B24] text-white" aria-label={t.title}>
      {/* Affiche servie dès le HTML : c'est elle qui peint le premier écran. */}
      <picture>
        <source media="(min-width: 768px)" srcSet={clip.landscape.poster} type="image/avif" />
        <source media="(min-width: 768px)" srcSet={clip.landscape.posterWebp ?? clip.landscape.poster} type="image/webp" />
        <source srcSet={clip.portrait.poster} type="image/avif" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={clip.portrait.posterWebp ?? clip.portrait.poster}
          alt={alt}
          width={720}
          height={1280}
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 -z-20 h-full w-full object-cover"
        />
      </picture>
      <div className="absolute inset-0 -z-10">
        <HeroFilm source={{ portrait: clip.portrait.video, landscape: clip.landscape.video }} />
      </div>
      {/* Voile : le message reste lisible sur n'importe quelle image. */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-[#0B141B] from-0% via-[#0B141B]/70 via-40% to-[#0B141B]/0 to-72%" />

      <div className="mx-auto w-full max-w-[1180px] px-4 pb-[calc(6.75rem+env(safe-area-inset-bottom))] pt-24 md:px-8 md:pb-16 md:pt-36">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/80 md:text-xs">{t.eyebrow}</p>
        <h1 className="mt-3 max-w-3xl font-display text-[2.1rem] font-semibold leading-[1.1] tracking-tight text-white [text-shadow:0_1px_18px_rgba(0,0,0,0.35)] md:text-6xl md:leading-[1.04]">
          {t.title}
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-6 text-white/90 [text-shadow:0_1px_14px_rgba(0,0,0,0.45)] md:mt-5 md:text-lg md:leading-8">{t.lead}</p>

        <div className="mt-6 md:mt-8">
          <HeroSearch locale={locale} zones={zones} placeholder={t.search} />
        </div>

        <nav aria-label={t.neuf} className="mt-4 flex flex-wrap gap-2 md:gap-3">
          <Link href="/programmes" className="inline-flex min-h-11 items-center rounded-full border border-white/35 bg-white/10 px-4 text-[13px] font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20">
            {t.neuf}
          </Link>
          <Link href="/carte" className="inline-flex min-h-11 items-center rounded-full border border-white/35 bg-white/10 px-4 text-[13px] font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20">
            {t.carte}
          </Link>
        </nav>
      </div>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-10 focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:text-ink">
        {t.skip}
      </a>
    </section>
  );
}
