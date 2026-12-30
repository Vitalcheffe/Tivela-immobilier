'use client';

import { useLocale } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { Reveal } from '@/components/motion/Reveal';

const COPY = {
  fr: {
    eyebrow: 'Lancement',
    title: 'Une place pour les promoteurs',
    accent: 'et les acheteurs exigeants.',
    lead: 'Tivela relie Casablanca, Marrakech, Rabat, Tanger, Agadir, Dubaï, Abu Dhabi, Ras Al Khaimah et Charjah. Les prix et rendements restent indicatifs.',
    programmes: 'Parcours promoteur',
    buyers: 'Parcours acheteur',
    compare: 'Comparer les zones'
  },
  en: {
    eyebrow: 'Launch',
    title: 'A place for developers',
    accent: 'and exacting buyers.',
    lead: 'Tivela connects Casablanca, Marrakech, Rabat, Tangier, Agadir, Dubai, Abu Dhabi, Ras Al Khaimah and Sharjah. Prices and yields remain indicative.',
    programmes: 'Developer path',
    buyers: 'Buyer path',
    compare: 'Compare zones'
  },
  ar: {
    eyebrow: 'الإطلاق',
    title: 'مكان للمطوّرين',
    accent: 'وللمشترين المتطلبين.',
    lead: 'تربط تيڤيلا الدار البيضاء ومراكش والرباط وطنجة وأكادير ودبي وأبوظبي ورأس الخيمة والشارقة. تبقى الأسعار والعوائد إرشادية.',
    programmes: 'مسار المطوّر',
    buyers: 'مسار المشتري',
    compare: 'مقارنة المناطق'
  }
};

export function LaunchClose() {
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  const t = COPY[locale];
  return (
    <section className="bg-[#FAF9F6]">
      <div className="mx-auto max-w-[1180px] px-4 py-16 md:px-8 md:py-24">
        <Reveal className="overflow-hidden rounded-[32px] border border-[#E7E3DC] bg-white">
          <div className="grid lg:grid-cols-[1.1fr_0.9fr]">
            <div className="p-8 md:p-12">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C5852]">{t.eyebrow}</p>
              <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight md:text-5xl">
                {t.title} <em className="font-editorial">{t.accent}</em>
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-7 text-[#5C5852]">{t.lead}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/pour-promoteurs" className="btn-primary">{t.programmes}</Link>
                <Link href="/pour-acheteurs" className="btn-secondary">{t.buyers}</Link>
                <Link href="/marche/comparer" className="btn-ghost">{t.compare}</Link>
              </div>
            </div>
            <div className="relative min-h-[280px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/media/editorial/aerial-community.jpg" alt="" className="absolute inset-0 h-full w-full object-cover" />
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
