'use client';

import { useLocale } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { useCurrency } from '@/components/providers/CurrencyProvider';
import type { Property } from '@/lib/types';

const ZONE_LABEL = {
  fr: 'zones de marché couvertes',
  en: 'market zones covered',
  ar: 'مناطق سوق مغطاة'
};

const HUB_LABEL = {
  fr: 'marchés',
  en: 'markets',
  ar: 'أسواق'
};

function numberTag(locale: 'fr' | 'en' | 'ar'): string {
  return locale === 'ar' ? 'ar-MA' : locale === 'en' ? 'en-GB' : 'fr-MA';
}

export function BentoGrid({
  featured,
  zoneCount,
  hubCount
}: {
  featured: Property[];
  zoneCount: number;
  hubCount: number;
}) {
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  const { fmt } = useCurrency();
  const tag = numberTag(locale);
  const picks = featured.slice(0, 3);

  return (
    <section className="mx-auto max-w-[1180px] px-4 py-10 md:px-8 md:py-16">
      <div className="text-center">
        <span className="pill-lilac">{locale === 'ar' ? 'أدوات المحفظة' : locale === 'en' ? 'Portfolio tools' : 'Outils portefeuille'}</span>
        <h2 className="mt-4 font-display text-4xl font-semibold tracking-tight md:text-5xl">
          {locale === 'ar' ? (
            <>متعدد الأدوار، لحظي، <em className="font-editorial">ثلاثي اللغة</em></>
          ) : locale === 'en' ? (
            <>Omni-role, real time, <em className="font-editorial">trilingual</em></>
          ) : (
            <>Multi-rôles, temps réel, <em className="font-editorial">trilingue</em></>
          )}
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-muted">
          {locale === 'ar'
            ? 'البائع والوكيل والمشتري والوكالة يعملون على نفس الكتالوج، بالفرنسية والإنجليزية والعربية.'
            : locale === 'en'
              ? 'Sellers, agents, buyers and agencies work from the same catalog, in French, English and Arabic.'
              : 'Vendeurs, agents, acheteurs et agences travaillent sur le même catalogue, en français, anglais et arabe.'}
        </p>
      </div>

      <div className="mt-10 grid gap-4 lg:grid-cols-3">
        <Link href="/marche" className="rounded-[28px] bg-white p-5 shadow-card">
          <p className="text-lg font-semibold">{locale === 'en' ? 'Unified market reading' : locale === 'ar' ? 'قراءة سوق موحّدة' : 'Lecture marché unifiée'}</p>
          <p className="mt-2 text-sm leading-6 text-muted">
            {locale === 'en' ? 'Compare sourced medians, yields and city guides in one place.' : locale === 'ar' ? 'قارن المتوسطات والعوائد وأدلة المدن في مكان واحد.' : 'Comparez médianes sourcées, rendements et guides de ville au même endroit.'}
          </p>
          <svg viewBox="0 0 280 120" className="mt-4 h-28 w-full" aria-hidden="true">
            <defs>
              <pattern id="hatch-bento" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
                <line x1="0" y1="0" x2="0" y2="6" stroke="#FF5FA8" strokeWidth="2" />
              </pattern>
            </defs>
            <path d="M0 80 C 40 70, 60 40, 90 52 C 120 64, 140 30, 170 42 C 200 54, 230 28, 280 36 L 280 120 L 0 120 Z" fill="url(#hatch-bento)" />
            <path d="M0 80 C 40 70, 60 40, 90 52 C 120 64, 140 30, 170 42 C 200 54, 230 28, 280 36" fill="none" stroke="#FF5FA8" strokeWidth="2.5" />
            <path d="M0 92 C 50 86, 80 70, 120 76 C 160 82, 190 58, 280 64" fill="none" stroke="#2F55FF" strokeWidth="2" />
          </svg>
        </Link>

        <Link href="/agences" className="relative min-h-[280px] overflow-hidden rounded-[28px] bg-[#111114] p-5 text-white shadow-lift">
          <p className="text-lg font-semibold">{locale === 'en' ? 'Verified counterparts' : locale === 'ar' ? 'أطراف موثّقة' : 'Contreparties vérifiées'}</p>
          <p className="mt-2 max-w-[16rem] text-sm leading-6 text-white/70">
            {locale === 'en' ? 'Agencies appear here only after verification. Empty today means the directory is waiting for real profiles.' : locale === 'ar' ? 'تظهر الوكالات هنا بعد التوثيق فقط. الدليل الفارغ ينتظر ملفات حقيقية.' : 'Les agences n’apparaissent qu’après vérification. Un annuaire vide attend des profils réels.'}
          </p>
          <div className="mt-8 grid grid-cols-2 gap-3">
            <div className="rounded-[20px] bg-white/10 p-4">
              <p className="text-3xl font-semibold tabular-nums">{new Intl.NumberFormat(tag).format(zoneCount)}</p>
              <p className="mt-1 text-[11px] text-white/60">{ZONE_LABEL[locale]}</p>
            </div>
            <div className="rounded-[20px] bg-white/10 p-4">
              <p className="text-3xl font-semibold tabular-nums">{new Intl.NumberFormat(tag).format(hubCount)}</p>
              <p className="mt-1 text-[11px] text-white/60">{HUB_LABEL[locale]}</p>
            </div>
          </div>
        </Link>

        <Link href="/collection" className="relative min-h-[320px] overflow-hidden rounded-[28px] shadow-lift lg:row-span-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/media/editorial/aerial-community.jpg" alt="" className="absolute inset-0 h-full w-full object-cover object-[center_40%]" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-5 text-white">
            <p className="text-2xl font-semibold leading-7">
              {locale === 'en' ? 'Homes, once they are real.' : locale === 'ar' ? 'العقارات عندما تصبح حقيقية.' : 'Les biens, une fois réels.'}
            </p>
          </div>
          {picks.length > 0 ? (
            <div className="absolute inset-x-0 top-16 flex flex-col items-start gap-2 px-4">
              {picks.map((property, index) => (
                <span key={property.id} className={`glass rounded-full px-3 py-1 text-xs font-semibold ${index === 1 ? 'self-end' : index === 2 ? 'self-center' : ''}`}>
                  {locale === 'ar' ? property.title_ar : locale === 'en' ? property.title_en : property.title_fr} · {fmt(property.base_price, property.currency)}
                </span>
              ))}
            </div>
          ) : (
            <div className="absolute inset-x-0 top-16 flex flex-col items-start gap-2 px-4">
              <span className="glass rounded-full px-3 py-1 text-xs font-semibold">
                {new Intl.NumberFormat(tag).format(zoneCount)} {ZONE_LABEL[locale]}
              </span>
              <span className="glass self-end rounded-full px-3 py-1 text-xs font-semibold">
                {locale === 'ar' ? 'كتالوج فارغ موجّه' : locale === 'en' ? 'Guided empty catalog' : 'Catalogue vide guidé'}
              </span>
            </div>
          )}
        </Link>

        <div className="relative min-h-[260px] overflow-hidden rounded-[28px] bg-[linear-gradient(135deg,#ffedd5_0%,#fce7f3_55%,#ede9fe_100%)] p-6 shadow-card lg:col-span-2">
          <p className="max-w-sm text-3xl font-semibold leading-8">
            {locale === 'en' ? 'From a first asset to a rental book' : locale === 'ar' ? 'من أصل أول إلى دفتر إيجار' : "D'un premier bien à un carnet locatif"}
          </p>
          <p className="mt-3 max-w-md text-sm leading-6 text-ink/70">
            {locale === 'en'
              ? 'Publish a mandate, estimate a ticket, then follow viewings across Morocco and the UAE.'
              : locale === 'ar'
                ? 'انشر تفويضاً وقدّر تذكرة ثم تابع الزيارات بين المغرب والإمارات.'
                : 'Publiez un mandat, estimez un ticket, puis suivez les visites entre le Maroc et les Émirats.'}
          </p>
          <Link href="/sell" className="btn-primary mt-6">{locale === 'en' ? 'Start now' : locale === 'ar' ? 'ابدأ الآن' : 'Commencer maintenant'}</Link>
        </div>
      </div>
    </section>
  );
}
