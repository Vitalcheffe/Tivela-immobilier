'use client';

import Image from 'next/image';
import { useLocale } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { Reveal } from '@/components/motion/Reveal';
import { formatNumber } from '@/lib/currency';
import { programmeCityLabel, programmeTitle, type OffPlanProgramme } from '@/lib/programmes';

const COPY = {
  fr: {
    eyebrow: 'Off-plan',
    title: 'Des programmes faits pour',
    accent: 'être montrés.',
    lead: 'Promoteur, plan de paiement, livraison, jalons de chantier et typologies — une fiche lisible pour l’acheteur, digne du lancement.',
    emptyTitle: 'Les premiers programmes s’affichent ici.',
    emptyLead: 'Dès qu’un promoteur publie un lancement au Maroc ou aux Émirats, la fiche présente galerie, échéancier et disponibilités.',
    cta: 'Publier un programme',
    open: 'Voir le programme',
    from: 'À partir de',
    all: 'Tous les programmes'
  },
  en: {
    eyebrow: 'Off-plan',
    title: 'Programmes designed to',
    accent: 'be shown well.',
    lead: 'Developer, payment plan, handover, construction milestones and unit types — a readable page for the buyer, worthy of the launch.',
    emptyTitle: 'The first programmes will appear here.',
    emptyLead: 'As soon as a developer publishes a launch in Morocco or the UAE, the page shows gallery, schedule and availability.',
    cta: 'Publish a programme',
    open: 'View programme',
    from: 'From',
    all: 'All programmes'
  },
  ar: {
    eyebrow: 'على الخارطة',
    title: 'مشاريع مصمّمة',
    accent: 'لتُعرض كما يجب.',
    lead: 'المطوّر وخطة الدفع والتسليم ومراحل البناء والأنماط — صفحة واضحة للمشتري وتليق بالإطلاق.',
    emptyTitle: 'ستظهر المشاريع الأولى هنا.',
    emptyLead: 'حالما ينشر مطوّر إطلاقاً في المغرب أو الإمارات، تعرض الصفحة المعرض والجدول والتوفر.',
    cta: 'انشر مشروعاً',
    open: 'عرض المشروع',
    from: 'ابتداءً من',
    all: 'كل المشاريع'
  }
};

export function OffPlanStrip({ programmes }: { programmes: OffPlanProgramme[] }) {
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  const t = COPY[locale];
  const items = programmes.slice(0, 3);

  return (
    <section className="border-y border-[#E7E3DC] bg-white">
      <div className="mx-auto max-w-[1180px] px-4 py-16 md:px-8 md:py-24">
        <Reveal>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C5852]">{t.eyebrow}</p>
          <div className="mt-3 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <h2 className="max-w-2xl font-display text-4xl font-semibold tracking-tight md:text-5xl">
              {t.title} <em className="font-editorial">{t.accent}</em>
            </h2>
            <p className="max-w-md text-sm leading-6 text-[#5C5852]">{t.lead}</p>
          </div>
        </Reveal>

        {items.length === 0 ? (
          <Reveal className="mt-10 rounded-[28px] border border-[#E7E3DC] bg-[#FAF9F6] px-6 py-12 md:px-10">
            <h3 className="font-display text-2xl font-semibold">{t.emptyTitle}</h3>
            <p className="mt-3 max-w-xl text-sm leading-6 text-[#5C5852]">{t.emptyLead}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/pour-promoteurs" className="btn-primary">{t.cta}</Link>
              <Link href="/programmes" className="btn-secondary">{t.all}</Link>
            </div>
          </Reveal>
        ) : (
          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {items.map((programme, index) => (
              <Reveal key={programme.slug} delay={index * 0.06}>
                <Link href={`/programmes/${programme.slug}`} className="group block overflow-hidden rounded-[28px] border border-[#E7E3DC] bg-[#FAF9F6]">
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <Image
                      src={programme.coverSrc}
                      alt={programmeTitle(programme, locale)}
                      fill
                      sizes="(max-width: 1024px) 100vw, 33vw"
                      className="object-cover transition duration-700 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-5">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">
                      {programme.developerName || programme.city}
                    </p>
                    <h3 className="mt-2 text-xl font-semibold tracking-tight">{programmeTitle(programme, locale)}</h3>
                    <p className="mt-2 text-sm text-[#5C5852]">
                      {programmeCityLabel(programme.city, locale)}
                      {programme.zone ? ` · ${programme.zone}` : ''}
                      {programme.delivery ? ` · ${programme.delivery}` : ''}
                    </p>
                    {programme.priceFrom != null ? (
                      <p className="mt-4 text-sm font-semibold tabular-nums">
                        {t.from} {formatNumber(programme.priceFrom, locale)} {programme.currency}
                      </p>
                    ) : null}
                    <p className="mt-4 text-sm font-semibold">{t.open}</p>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
