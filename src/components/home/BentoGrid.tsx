'use client';

import { useLocale } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { useCurrency } from '@/components/providers/CurrencyProvider';

export function BentoGrid() {
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  const { fmt } = useCurrency();

  return (
    <section className="mx-auto max-w-[1180px] px-4 py-10 md:px-8 md:py-16">
      <div className="text-center">
        <span className="pill-lilac">{locale === 'ar' ? 'منظومة Tivela' : locale === 'en' ? 'Tivela ecosystem' : 'Écosystème Tivela'}</span>
        <h2 className="mt-4 font-display text-4xl font-semibold tracking-tight md:text-5xl">
          {locale === 'ar' ? (
            <>متعدد الأدوار، لحظي، <em className="font-editorial">ثلاثي اللغة</em></>
          ) : locale === 'en' ? (
            <>Multi-role, real time, <em className="font-editorial">trilingual</em></>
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
        <Link href="/workspace" className="rounded-[28px] bg-white p-5 shadow-card">
          <p className="text-lg font-semibold">{locale === 'en' ? 'Unified dashboard' : locale === 'ar' ? 'لوحة موحدة' : 'Dashboard unifié'}</p>
          <p className="mt-2 text-sm leading-6 text-muted">
            {locale === 'en' ? 'Track properties, income and growth metrics in one workspace.' : locale === 'ar' ? 'تابع العقارات والدخل والنمو في مساحة واحدة.' : 'Suivez biens, revenus et croissance dans un seul espace.'}
          </p>
          <svg viewBox="0 0 280 120" className="mt-4 h-28 w-full">
            <path d="M0 80 C 40 70, 60 40, 90 52 C 120 64, 140 30, 170 42 C 200 54, 230 28, 280 36 L 280 120 L 0 120 Z" fill="#F3E8FF" />
            <path d="M0 80 C 40 70, 60 40, 90 52 C 120 64, 140 30, 170 42 C 200 54, 230 28, 280 36" fill="none" stroke="#C084FC" strokeWidth="2.5" />
            <path d="M0 92 C 50 86, 80 70, 120 76 C 160 82, 190 58, 280 64" fill="none" stroke="#F9A8D4" strokeWidth="2" />
          </svg>
        </Link>

        <Link href="/workspace" className="relative min-h-[280px] overflow-hidden rounded-[28px] bg-[#111114] p-5 text-white shadow-lift">
          <p className="text-lg font-semibold">{locale === 'en' ? 'Collaborative agencies' : locale === 'ar' ? 'وكالات متعاونة' : 'Collaboratif & agences'}</p>
          <p className="mt-2 max-w-[16rem] text-sm leading-6 text-white/70">
            {locale === 'en' ? 'Agents and agencies share mandates, pitches and viewings.' : locale === 'ar' ? 'الوكلاء والوكالات يتقاسمون التفويضات والعروض.' : 'Agents et agences partagent mandats, pitches et visites.'}
          </p>
          <svg viewBox="0 0 280 200" className="mx-auto mt-2 h-44 w-full">
            <defs>
              <radialGradient id="globe" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#7C6CFF" stopOpacity="0.75" />
                <stop offset="55%" stopColor="#3B5BFF" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#111114" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="140" cy="104" r="78" fill="url(#globe)" />
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <ellipse key={i} cx="140" cy="104" rx={74 - i * 9} ry="74" fill="none" stroke="#9AA8FF" strokeOpacity="0.5" />
            ))}
            {[0, 1, 2, 3, 4].map((i) => (
              <ellipse key={`h-${i}`} cx="140" cy="104" rx="74" ry={16 + i * 12} fill="none" stroke="#C4B5FD" strokeOpacity="0.42" />
            ))}
          </svg>
          <span className="absolute start-5 top-[58%] rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] backdrop-blur">Casa desk</span>
          <span className="absolute end-5 top-[46%] rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] backdrop-blur">Dubai desk</span>
          <span className="absolute start-1/2 bottom-5 -translate-x-1/2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] backdrop-blur">
            {locale === 'ar' ? 'وكلاء مستقلون' : locale === 'en' ? 'Independent agents' : 'Agents indépendants'}
          </span>
        </Link>

        <Link href="/collection" className="relative min-h-[320px] overflow-hidden rounded-[28px] shadow-lift lg:row-span-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/media/editorial/aerial-community.jpg" alt="" className="absolute inset-0 h-full w-full object-cover object-[center_40%]" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-5 text-white">
            <p className="text-2xl font-semibold leading-7">
              {locale === 'en' ? 'Smart homes. Smarter investments.' : locale === 'ar' ? 'منازل أذكى. استثمار أذكى.' : 'Villas & résidences. Investissement intelligent.'}
            </p>
          </div>
          <span className="glass absolute start-4 top-16 rounded-full px-3 py-1 text-xs font-semibold">{fmt(8900000, 'MAD')}</span>
          <span className="glass absolute end-4 top-28 rounded-full px-3 py-1 text-xs font-semibold">{fmt(2450000, 'AED')}</span>
          <span className="glass absolute start-10 bottom-24 rounded-full px-3 py-1 text-xs font-semibold">{fmt(12500000, 'MAD')}</span>
        </Link>

        <div className="relative min-h-[260px] overflow-hidden rounded-[28px] bg-[linear-gradient(135deg,#ffedd5_0%,#fce7f3_55%,#ede9fe_100%)] p-6 shadow-card lg:col-span-2">
          <p className="max-w-sm text-3xl font-semibold leading-8">
            {locale === 'en' ? 'From a first asset to a rental empire' : locale === 'ar' ? 'من أصل أول إلى محفظة عقارية' : "D'un premier bien à un empire immobilier"}
          </p>
          <p className="mt-3 max-w-md text-sm leading-6 text-ink/70">
            {locale === 'en'
              ? 'Coordinate mandates, viewings and closings with independent agents across Morocco and Dubai.'
              : locale === 'ar'
                ? 'نسّق التفويضات والزيارات والإغلاقات مع وكلاء مستقلين بين المغرب ودبي.'
                : 'Coordonnez mandats, visites et closings avec des agents indépendants entre le Maroc et Dubaï.'}
          </p>
          <Link href="/sell" className="btn-primary mt-6">{locale === 'en' ? 'Start now' : locale === 'ar' ? 'ابدأ الآن' : 'Commencer maintenant'}</Link>
          <div className="absolute end-6 top-8 hidden w-64 rotate-[-8deg] rounded-[22px] bg-white p-4 shadow-lift md:block">
            <p className="text-xs font-semibold">{locale === 'en' ? 'Top agencies' : 'Top agents & agences'}</p>
            <div className="mt-3 space-y-2.5">
              <div>
                <div className="mb-1 flex justify-between text-[10px] text-muted"><span>Casa</span><span>82%</span></div>
                <div className="flex gap-0.5">{Array.from({ length: 12 }).map((_, i) => <span key={i} className={`h-2 flex-1 rounded-sm ${i < 10 ? 'bg-emerald-400' : 'bg-mint'}`} />)}</div>
              </div>
              <div>
                <div className="mb-1 flex justify-between text-[10px] text-muted"><span>Dubaï</span><span>64%</span></div>
                <div className="flex gap-0.5">{Array.from({ length: 12 }).map((_, i) => <span key={i} className={`h-2 flex-1 rounded-sm ${i < 8 ? 'bg-cobalt' : 'bg-cobalt-soft'}`} />)}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
