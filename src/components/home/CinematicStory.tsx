'use client';

import { useRef } from 'react';
import { useLocale } from 'next-intl';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Link } from '@/i18n/navigation';
import type { ZoneMedian } from '@/lib/data';
import { formatNumber } from '@/lib/currency';

const CHAPTERS = {
  fr: [
    { kicker: '01 · Maroc', title: 'Lire le quartier,', accent: 'pas la ville.', text: 'Une médiane de ville mélange des marchés différents. Tivela ouvre la zone, l’échantillon et la fourchette.' },
    { kicker: '02 · Preuve', title: 'Séparer le prix demandé', accent: 'de l’indice officiel.', text: 'Les prix d’annonce et l’IPAI ne disent pas la même chose. Les deux restent visibles, datés, sourcés.' },
    { kicker: '03 · Émirats', title: 'Comparer le ticket', accent: 'sans carte du monde.', text: 'Sept émirats navigables. Quatre ont des médianes publiées. Les autres ouvrent une demande de couverture.' }
  ],
  en: [
    { kicker: '01 · Morocco', title: 'Read the neighborhood,', accent: 'not the city.', text: 'A city median mixes different markets. Tivela opens the zone, the sample and the range.' },
    { kicker: '02 · Evidence', title: 'Keep asking prices', accent: 'apart from the official index.', text: 'Listing prices and IPAI do not say the same thing. Both stay visible, dated and sourced.' },
    { kicker: '03 · UAE', title: 'Compare the ticket', accent: 'without a world map.', text: 'Seven emirates are navigable. Four have published medians. The others open a coverage request.' }
  ],
  ar: [
    { kicker: '01 · المغرب', title: 'اقرأ الحي', accent: 'لا المدينة.', text: 'وسيط المدينة يخلط أسواقاً مختلفة. تيڤيلا تفتح المنطقة والعينة والنطاق.' },
    { kicker: '02 · الدليل', title: 'افصل السعر المطلوب', accent: 'عن المؤشر الرسمي.', text: 'أسعار الإعلان ومؤشر IPAI لا يقولان الشيء نفسه. كلاهما ظاهر ومؤرخ وموثّق.' },
    { kicker: '03 · الإمارات', title: 'قارن التذكرة', accent: 'بلا خريطة عالم.', text: 'الإمارات السبع قابلة للتنقل. أربع لديها متوسطات منشورة. والبقية تفتح طلب تغطية.' }
  ]
};

const FRAMES = [
  '/media/brand/tivela-morocco-still.jpg',
  '/media/editorial/villa-pool-modern.jpg',
  '/media/brand/tivela-uae-still.jpg'
];

export function CinematicStory({ zones }: { zones: ZoneMedian[] }) {
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  const reduced = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const chapters = CHAPTERS[locale];
  const ma = zones.filter((z) => z.country === 'MA').length;
  const ae = zones.filter((z) => z.country === 'AE').length;

  const opacity0 = useTransform(scrollYProgress, [0, 0.28, 0.4], [1, 1, 0]);
  const opacity1 = useTransform(scrollYProgress, [0.28, 0.4, 0.62, 0.74], [0, 1, 1, 0]);
  const opacity2 = useTransform(scrollYProgress, [0.62, 0.74, 1], [0, 1, 1]);
  const opacities = [opacity0, opacity1, opacity2];

  if (reduced) {
    return (
      <section className="mx-auto max-w-[1180px] space-y-4 px-4 py-16 md:px-8">
        {chapters.map((chapter, index) => (
          <article key={chapter.kicker} className="overflow-hidden rounded-[32px] bg-white shadow-card md:grid md:grid-cols-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={FRAMES[index]} alt="" className="h-56 w-full object-cover" />
            <div className="p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-cobalt">{chapter.kicker}</p>
              <h2 className="mt-3 font-display text-3xl font-medium">{chapter.title} <em className="font-editorial">{chapter.accent}</em></h2>
              <p className="mt-3 text-sm leading-6 text-muted">{chapter.text}</p>
            </div>
          </article>
        ))}
      </section>
    );
  }

  return (
    <section ref={ref} className="relative h-[280vh]">
      <div className="sticky top-0 flex h-[100svh] items-center overflow-hidden">
        {FRAMES.map((src, index) => (
          <motion.img
            key={src}
            src={src}
            alt=""
            style={{ opacity: opacities[index] }}
            className="absolute inset-0 h-full w-full object-cover"
          />
        ))}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(238,241,245,0.15),rgba(17,17,20,0.28)_55%,rgba(238,241,245,0.82))]" />
        <div className="relative mx-auto min-h-[320px] w-full max-w-[1180px] px-4 md:px-8">
          {chapters.map((chapter, index) => (
            <motion.div key={chapter.kicker} style={{ opacity: opacities[index] }} className="absolute max-w-xl rounded-[32px] glass-strong p-6 md:p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-cobalt">{chapter.kicker}</p>
              <h2 className="mt-3 font-display text-4xl font-medium tracking-tight md:text-5xl">
                {chapter.title} <em className="font-editorial">{chapter.accent}</em>
              </h2>
              <p className="mt-4 text-sm leading-6 text-muted">{chapter.text}</p>
              <p className="mt-4 text-xs text-muted">
                {formatNumber(ma, locale)} {locale === 'en' ? 'Morocco zones' : locale === 'ar' ? 'منطقة مغربية' : 'zones Maroc'} · {formatNumber(ae, locale)} {locale === 'en' ? 'UAE zones' : locale === 'ar' ? 'منطقة إماراتية' : 'zones Émirats'}
              </p>
              <Link href="/marche" className="btn-primary mt-5">{locale === 'en' ? 'Open the market' : locale === 'ar' ? 'افتح السوق' : 'Ouvrir le marché'}</Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
