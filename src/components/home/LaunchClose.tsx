'use client';

import { useLocale } from 'next-intl';
import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import { IVORY_BLUR } from '@/lib/blur';

const COPY = {
  fr: {
    eyebrow: 'Lancement',
    title: 'Une place pour les promoteurs',
    accent: 'et les acheteurs exigeants.',
    lead: 'Tivela lit le Maroc et les Émirats arabes unis. Les médianes publiées couvrent aujourd’hui le Maroc et Dubaï. Les prix restent indicatifs.',
    programmes: 'Parcours promoteur',
    buyers: 'Parcours acheteur',
    compare: 'Comparer les zones'
  },
  en: {
    eyebrow: 'Launch',
    title: 'A place for developers',
    accent: 'and exacting buyers.',
    lead: 'Tivela reads Morocco and the United Arab Emirates. Published medians currently cover Morocco and Dubai. Prices remain indicative.',
    programmes: 'Developer path',
    buyers: 'Buyer path',
    compare: 'Compare zones'
  },
  ar: {
    eyebrow: 'الإطلاق',
    title: 'مكان للمطوّرين',
    accent: 'وللمشترين المتطلبين.',
    lead: 'تقرأ تيڤيلا المغرب والإمارات العربية المتحدة. الوسطاء المنشورة تغطي اليوم المغرب ودبي. تبقى الأسعار إرشادية.',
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
        <div className="overflow-hidden rounded-[32px] border border-[#E7E3DC] bg-white">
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
              <Image src="/media/editorial/aerial-community.jpg" alt="" fill sizes="(max-width: 768px) 100vw, 50vw" placeholder="blur" blurDataURL={IVORY_BLUR} className="object-cover" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
