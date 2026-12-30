'use client';

import { useLocale } from 'next-intl';
import { Link } from '@/i18n/navigation';

const COPY = {
  fr: {
    eyebrow: 'Espaces dédiés',
    title: 'Choisir votre espace',
    lead: 'Chaque métier entre par sa propre lecture : mandats, visites, patrimoine, programmes ou acquisition.',
    items: [
      { href: '/pour-agences', label: 'Pour Agences', hint: 'Sièges, leads, mandats' },
      { href: '/pour-agents', label: 'Pour Agents', hint: 'Pipeline et visites' },
      { href: '/pour-proprietaires', label: 'Pour Propriétaires', hint: 'Prix, mandat, canal' },
      { href: '/pour-promoteurs', label: 'Pour Promoteurs', hint: 'Programmes et stocks' },
      { href: '/pour-acheteurs', label: 'Pour Acheteurs', hint: 'Recherche et shortlist' }
    ]
  },
  en: {
    eyebrow: 'Dedicated spaces',
    title: 'Choose your space',
    lead: 'Each role enters through its own reading: mandates, viewings, patrimony, programmes or acquisition.',
    items: [
      { href: '/pour-agences', label: 'For agencies', hint: 'Seats, leads, mandates' },
      { href: '/pour-agents', label: 'For agents', hint: 'Pipeline and viewings' },
      { href: '/pour-proprietaires', label: 'For owners', hint: 'Price, mandate, channel' },
      { href: '/pour-promoteurs', label: 'For developers', hint: 'Programmes and stock' },
      { href: '/pour-acheteurs', label: 'For buyers', hint: 'Search and shortlist' }
    ]
  },
  ar: {
    eyebrow: 'مساحات مخصّصة',
    title: 'اختر مساحتك',
    lead: 'كل مهنة تدخل من قراءتها الخاصة: التفويضات، الزيارات، الثروة، البرامج أو الاقتناء.',
    items: [
      { href: '/pour-agences', label: 'للوكالات', hint: 'المقاعد والعملاء والتفويضات' },
      { href: '/pour-agents', label: 'للوكلاء', hint: 'المسار والزيارات' },
      { href: '/pour-proprietaires', label: 'للملّاك', hint: 'السعر والتفويض والقناة' },
      { href: '/pour-promoteurs', label: 'للمطوّرين', hint: 'البرامج والمخزون' },
      { href: '/pour-acheteurs', label: 'للمشترين', hint: 'البحث والقائمة المختصرة' }
    ]
  }
} as const;

export function PersonaStrip() {
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  const t = COPY[locale];

  return (
    <section className="border-y border-[#E5E1D8] bg-[#FAF9F6]" aria-labelledby="persona-strip-title">
      <div className="mx-auto max-w-[1180px] px-4 py-12 md:px-8 md:py-16">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C5852]">{t.eyebrow}</p>
        <div className="mt-3 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <h2 id="persona-strip-title" className="font-display text-3xl font-semibold tracking-tight text-[#111111] md:text-4xl">
            {t.title}
          </h2>
          <p className="max-w-xl text-sm leading-6 text-[#5C5852]">{t.lead}</p>
        </div>
        <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {t.items.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="flex h-full flex-col border border-[#E5E1D8] bg-white px-4 py-5 transition hover:border-[#111111]"
              >
                <span className="text-sm font-semibold text-[#111111]">{item.label}</span>
                <span className="mt-2 text-xs leading-5 text-[#6B6B6B]">{item.hint}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
