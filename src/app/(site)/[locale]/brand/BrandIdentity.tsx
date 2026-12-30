'use client';

import { useMemo, useState } from 'react';
import { TivelaLogo, type TivelaLogoSize, type TivelaLogoTheme, type TivelaLogoVariant } from '@/components/brand/TivelaLogo';
import {
  AnimatedCounter,
  ArchitecturalFrame,
  FadeRise,
  MagneticButton,
  PageTransitionShell,
  ScrollProgressBar,
  StaggerGrid,
  StaggerItem
} from '@/components/motion';

type Locale = 'fr' | 'en' | 'ar';

const COPY = {
  fr: {
    eyebrow: 'Identité · Mouvement',
    title: 'Une maison d’architecture,',
    titleAccent: 'dessinée comme un plan.',
    lead: 'Le monogramme Tivela reprend deux toitures en porte-à-faux, un horizon Maroc ↔ Émirats et un axe de villa. Encre sur ivoire, filet pierre.',
    replay: 'Rejouer le tracé',
    variants: 'Variantes',
    themes: 'Thèmes',
    sizes: 'Échelles',
    type: 'Typographie',
    typeLead: 'Sans éditoriale pour la structure, serif italique pour la voix.',
    typeLine: 'Casablanca, puis Dubaï.',
    typeItalic: 'Maisons, villas, horizons.',
    motion: 'Système de mouvement',
    motionLead: 'Courbe [0.22, 1, 0.36, 1], révélations au scroll, compteurs tabulaires, cadre photographique.',
    counters: 'Indicateurs',
    price: 'Prix signature',
    yield: 'Rendement',
    area: 'Surface',
    deals: 'Mandats',
    cta: 'Demander une visite',
    frames: 'Cadres architecturaux',
    framesLead: 'Photographies réelles déjà présentes dans la médiathèque Tivela.',
    grid: 'Grille chorégraphiée',
    villa: 'Villa contemporaine, volumes en porte-à-faux',
    glass: 'Villa vitrée, terrasse et bassin',
    dubai: 'Horizon de Dubaï au crépuscule',
    riad: 'Cour marocaine, géométrie et eau',
    interior: 'Séjour ouvert, lumière latérale',
    palm: 'Palmeraie et architecture de terre'
  },
  en: {
    eyebrow: 'Identity · Motion',
    title: 'An architecture house,',
    titleAccent: 'drawn like a plan.',
    lead: 'The Tivela monogram is built from twin cantilevered roofs, a Morocco ↔ Emirates horizon, and a villa axis. Ink on ivory, stone hairline.',
    replay: 'Replay the draw-in',
    variants: 'Variants',
    themes: 'Themes',
    sizes: 'Scales',
    type: 'Typography',
    typeLead: 'Editorial sans for structure, italic serif for voice.',
    typeLine: 'Casablanca, then Dubai.',
    typeItalic: 'Houses, villas, horizons.',
    motion: 'Motion system',
    motionLead: 'Curve [0.22, 1, 0.36, 1], scroll reveals, tabular counters, photographic frames.',
    counters: 'Indicators',
    price: 'Signature price',
    yield: 'Yield',
    area: 'Area',
    deals: 'Mandates',
    cta: 'Request a viewing',
    frames: 'Architectural frames',
    framesLead: 'Real photographs already held in the Tivela media library.',
    grid: 'Choreographed grid',
    villa: 'Contemporary villa, cantilevered volumes',
    glass: 'Glazed villa, terrace and pool',
    dubai: 'Dubai horizon at dusk',
    riad: 'Moroccan courtyard, geometry and water',
    interior: 'Open living room, lateral light',
    palm: 'Palm grove and earthen architecture'
  },
  ar: {
    eyebrow: 'الهوية · الحركة',
    title: 'دار معمارية',
    titleAccent: 'مرسومة كالمخطط.',
    lead: 'مونوغرام تيڤيلا مبني من سقفين معلّقين، وأفق المغرب ↔ الإمارات، ومحور فيلا. حبر على عاج، وخط حجري.',
    replay: 'إعادة رسم الشعار',
    variants: 'التنويعات',
    themes: 'السمات',
    sizes: 'المقاييس',
    type: 'الطباعة',
    typeLead: 'خط تحريري للبنية، وسيريف مائل للصوت.',
    typeLine: 'الدار البيضاء، ثم دبي.',
    typeItalic: 'دور، فيلات، آفاق.',
    motion: 'نظام الحركة',
    motionLead: 'منحنى [0.22, 1, 0.36, 1]، ظهور عند التمرير، عدّادات ثابتة العرض، وإطار فوتوغرافي.',
    counters: 'المؤشرات',
    price: 'سعر توقيعي',
    yield: 'العائد',
    area: 'المساحة',
    deals: 'الوكالات',
    cta: 'طلب زيارة',
    frames: 'إطارات معمارية',
    framesLead: 'صور حقيقية موجودة مسبقاً في مكتبة وسائط تيڤيلا.',
    grid: 'شبكة متسلسلة',
    villa: 'فيلا معاصرة بكتل معلّقة',
    glass: 'فيلا زجاجية مع تراس ومسبح',
    dubai: 'أفق دبي عند الغسق',
    riad: 'فناء مغربي وهندسة وماء',
    interior: 'غرفة معيشة مفتوحة وضوء جانبي',
    palm: 'واحة نخيل وعمارة طينية'
  }
} as const;

const VARIANTS: TivelaLogoVariant[] = ['mark', 'lockup', 'stacked'];
const THEMES: TivelaLogoTheme[] = ['light', 'dark'];
const SIZES: TivelaLogoSize[] = ['sm', 'md', 'lg', 'xl'];

export function BrandIdentity({ locale }: { locale: Locale }) {
  const t = COPY[locale];
  const [replayKey, setReplayKey] = useState(0);
  const numberLocale = locale === 'ar' ? 'ar-MA' : locale === 'en' ? 'en-GB' : 'fr-MA';

  const frames = useMemo(
    () => [
      { src: '/media/editorial/villa-white-deck.jpg', alt: t.villa },
      { src: '/media/editorial/villa-glass-dusk.jpg', alt: t.glass },
      { src: '/media/editorial/dubai-skyline.jpg', alt: t.dubai },
      { src: '/media/editorial/morocco-riad.jpg', alt: t.riad },
      { src: '/media/editorial/interior-living-white.jpg', alt: t.interior },
      { src: '/media/editorial/morocco-palmeraie.jpg', alt: t.palm }
    ],
    [t]
  );

  return (
    <>
      <ScrollProgressBar tone="obsidian" />
      <PageTransitionShell>
        <div className="bg-[#FAF9F6] text-[#111111]">
          <section className="border-b border-[#E5E1D8] bg-[#FAF9F6]">
            <div className="mx-auto grid max-w-site gap-12 px-4 py-20 md:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
              <FadeRise>
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#5C5852]">{t.eyebrow}</p>
                <h1 className="mt-5 max-w-xl font-display text-4xl leading-[1.05] md:text-6xl">
                  {t.title} <em className="font-editorial">{t.titleAccent}</em>
                </h1>
                <p className="mt-6 max-w-lg text-sm leading-relaxed text-[#5C5852] md:text-base">{t.lead}</p>
                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <MagneticButton
                    className="border-[#111111] bg-[#111111] text-[#FAF9F6]"
                    onClick={() => setReplayKey((n) => n + 1)}
                  >
                    {t.replay}
                  </MagneticButton>
                  <MagneticButton className="border-[#E5E1D8] bg-white text-[#111111]">{t.cta}</MagneticButton>
                </div>
              </FadeRise>
              <FadeRise delay={0.12} className="flex justify-center lg:justify-end">
                <TivelaLogo variant="stacked" theme="light" size="xl" animated caption replayKey={replayKey} />
              </FadeRise>
            </div>
          </section>

          <section className="mx-auto max-w-site px-4 py-16 md:px-6">
            <FadeRise>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C5852]">{t.variants}</p>
            </FadeRise>
            <StaggerGrid className="mt-8 grid gap-4 md:grid-cols-3">
              {VARIANTS.map((variant) => (
                <StaggerItem key={variant} className="flex min-h-[240px] flex-col border border-[#E5E1D8] bg-white p-8">
                  <p className="text-[11px] uppercase tracking-[0.18em] text-[#6B6B6B]">{variant}</p>
                  <div className="flex flex-1 items-center justify-center">
                    <TivelaLogo variant={variant} theme="light" size="lg" animated caption={variant !== 'mark'} replayKey={replayKey} />
                  </div>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </section>

          <section className="border-y border-[#E5E1D8] bg-white">
            <div className="mx-auto max-w-site px-4 py-16 md:px-6">
              <FadeRise>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C5852]">{t.themes}</p>
              </FadeRise>
              <div className="mt-8 grid gap-4 md:grid-cols-2">
                {THEMES.map((theme) => (
                  <div
                    key={theme}
                    className={`flex min-h-[220px] items-center justify-center p-8 ${
                      theme === 'light' ? 'border border-[#E5E1D8] bg-[#FAF9F6]' : 'bg-[#111111]'
                    }`}
                  >
                    <TivelaLogo variant="stacked" theme={theme} size="lg" animated caption replayKey={replayKey} />
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="mx-auto max-w-site px-4 py-16 md:px-6">
            <FadeRise>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C5852]">{t.sizes}</p>
            </FadeRise>
            <div className="mt-8 flex flex-wrap items-end gap-10">
              {SIZES.map((size) => (
                <TivelaLogo key={size} variant="lockup" theme="light" size={size} caption />
              ))}
            </div>
          </section>

          <section className="border-y border-[#E5E1D8] bg-[#111111] text-[#FAF9F6]">
            <div className="mx-auto grid max-w-site gap-10 px-4 py-16 md:grid-cols-2 md:px-6">
              <FadeRise>
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#E5E1D8]">{t.type}</p>
                <p className="mt-5 font-display text-4xl leading-tight md:text-5xl">{t.typeLine}</p>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-white/65">{t.typeLead}</p>
              </FadeRise>
              <FadeRise delay={0.1} className="space-y-4">
                <p className="text-sm font-semibold uppercase tracking-[0.32em]">TIVELA IMMOBILIER</p>
                <p className="font-editorial text-3xl">{t.typeItalic}</p>
                <p className="text-xs uppercase tracking-[0.22em] text-[#E5E1D8]">Casablanca · Dubai · Abu Dhabi</p>
              </FadeRise>
            </div>
          </section>

          <section className="mx-auto max-w-site px-4 py-16 md:px-6">
            <FadeRise>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C5852]">{t.motion}</p>
              <h2 className="mt-3 font-display text-3xl md:text-4xl">{t.counters}</h2>
              <p className="mt-3 max-w-xl text-sm text-[#5C5852]">{t.motionLead}</p>
            </FadeRise>
            <StaggerGrid className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StaggerItem className="border border-[#E5E1D8] bg-white p-6">
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#6B6B6B]">{t.price}</p>
                <p className="mt-3 text-2xl font-semibold">
                  <AnimatedCounter value={4850000} locale={numberLocale} suffix=" MAD" />
                </p>
              </StaggerItem>
              <StaggerItem className="border border-[#E5E1D8] bg-white p-6">
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#6B6B6B]">{t.yield}</p>
                <p className="mt-3 text-2xl font-semibold">
                  <AnimatedCounter value={7.4} decimals={1} locale={numberLocale} suffix="%" />
                </p>
              </StaggerItem>
              <StaggerItem className="border border-[#E5E1D8] bg-white p-6">
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#6B6B6B]">{t.area}</p>
                <p className="mt-3 text-2xl font-semibold">
                  <AnimatedCounter value={640} locale={numberLocale} suffix=" m²" />
                </p>
              </StaggerItem>
              <StaggerItem className="border border-[#E5E1D8] bg-white p-6">
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#6B6B6B]">{t.deals}</p>
                <p className="mt-3 text-2xl font-semibold">
                  <AnimatedCounter value={128} locale={numberLocale} />
                </p>
              </StaggerItem>
            </StaggerGrid>
          </section>

          <section className="border-t border-[#E5E1D8] bg-white">
            <div className="mx-auto max-w-site px-4 py-16 md:px-6">
              <FadeRise>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C5852]">{t.frames}</p>
                <h2 className="mt-3 font-display text-3xl md:text-4xl">{t.grid}</h2>
                <p className="mt-3 max-w-xl text-sm text-[#5C5852]">{t.framesLead}</p>
              </FadeRise>
              <StaggerGrid className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {frames.map((frame) => (
                  <StaggerItem key={frame.src}>
                    <ArchitecturalFrame src={frame.src} alt={frame.alt} className="aspect-[4/3]" />
                    <p className="mt-3 text-xs uppercase tracking-[0.14em] text-[#6B6B6B]">{frame.alt}</p>
                  </StaggerItem>
                ))}
              </StaggerGrid>
            </div>
          </section>
        </div>
      </PageTransitionShell>
    </>
  );
}
