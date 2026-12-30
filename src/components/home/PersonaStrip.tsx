'use client';

import { useMemo, useState } from 'react';
import { useLocale } from 'next-intl';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Link } from '@/i18n/navigation';
import { EDITORIAL_EASE } from '@/components/motion/ease';

type RoleId = 'agency' | 'agent' | 'owner' | 'developer' | 'buyer';

const ROLES: RoleId[] = ['agency', 'agent', 'owner', 'developer', 'buyer'];

const COPY = {
  fr: {
    eyebrow: 'Espaces dédiés',
    title: 'Choisir votre espace',
    lead: 'Chaque métier entre par sa propre lecture : mandats, visites, patrimoine, programmes ou acquisition.',
    open: 'Entrer dans l’espace',
    path: 'Voir le parcours',
    roles: {
      agency: { label: 'Pour Agences', hint: 'Sièges, leads, mandats', href: '/pour-agences', workspace: '/workspace/agence' },
      agent: { label: 'Pour Agents', hint: 'Pipeline et visites', href: '/pour-agents', workspace: '/workspace/agent' },
      owner: { label: 'Pour Propriétaires', hint: 'Prix, mandat, canal', href: '/pour-proprietaires', workspace: '/workspace/proprietaire' },
      developer: { label: 'Pour Promoteurs', hint: 'Programmes et stocks', href: '/pour-promoteurs', workspace: '/workspace/promoteur' },
      buyer: { label: 'Pour Acheteurs', hint: 'Recherche et shortlist', href: '/pour-acheteurs', workspace: '/workspace/acheteur' }
    },
    preview: {
      agency: { kicker: 'Workspace agence', title: 'Pipeline multi-villes', metric: '5 sièges', bars: [42, 68, 54, 86, 61, 74], rows: ['Mandat Anfa · visite', 'Lead MRE · qualifié', 'Offre Bouskoura'] },
      agent: { kicker: 'Workspace agent', title: 'Visites du jour', metric: '3 RDV', bars: [36, 58, 80, 49, 72, 64], rows: ['10:30 · Gauthier', '14:00 · Marina', '17:15 · Palmeraie'] },
      owner: { kicker: 'Workspace propriétaire', title: 'Mandat en cours', metric: 'Smart Estimate', bars: [48, 52, 60, 66, 71, 78], rows: ['Estimation indicative', 'Canal agence', 'Offres reçues'] },
      developer: { kicker: 'Workspace promoteur', title: 'Stock programme', metric: 'Unités', bars: [70, 62, 55, 48, 41, 36], rows: ['Disponible', 'Réservé', 'Livraison'] },
      buyer: { kicker: 'Workspace acheteur', title: 'Shortlist corridor', metric: 'Casa ↔ EAU', bars: [40, 57, 63, 72, 68, 81], rows: ['Anfa · MAD', 'Saadiyat · AED', 'Visite à planifier'] }
    }
  },
  en: {
    eyebrow: 'Dedicated spaces',
    title: 'Choose your space',
    lead: 'Each role enters through its own reading: mandates, viewings, patrimony, programmes or acquisition.',
    open: 'Enter the space',
    path: 'See the path',
    roles: {
      agency: { label: 'For agencies', hint: 'Seats, leads, mandates', href: '/pour-agences', workspace: '/workspace/agence' },
      agent: { label: 'For agents', hint: 'Pipeline and viewings', href: '/pour-agents', workspace: '/workspace/agent' },
      owner: { label: 'For owners', hint: 'Price, mandate, channel', href: '/pour-proprietaires', workspace: '/workspace/proprietaire' },
      developer: { label: 'For developers', hint: 'Programmes and stock', href: '/pour-promoteurs', workspace: '/workspace/promoteur' },
      buyer: { label: 'For buyers', hint: 'Search and shortlist', href: '/pour-acheteurs', workspace: '/workspace/acheteur' }
    },
    preview: {
      agency: { kicker: 'Agency workspace', title: 'Multi-city pipeline', metric: '5 seats', bars: [42, 68, 54, 86, 61, 74], rows: ['Anfa mandate · viewing', 'MRE lead · qualified', 'Bouskoura offer'] },
      agent: { kicker: 'Agent workspace', title: 'Today’s viewings', metric: '3 visits', bars: [36, 58, 80, 49, 72, 64], rows: ['10:30 · Gauthier', '14:00 · Marina', '17:15 · Palmeraie'] },
      owner: { kicker: 'Owner workspace', title: 'Live mandate', metric: 'Smart Estimate', bars: [48, 52, 60, 66, 71, 78], rows: ['Indicative estimate', 'Agency channel', 'Offers received'] },
      developer: { kicker: 'Developer workspace', title: 'Programme stock', metric: 'Units', bars: [70, 62, 55, 48, 41, 36], rows: ['Available', 'Reserved', 'Handover'] },
      buyer: { kicker: 'Buyer workspace', title: 'Corridor shortlist', metric: 'Casa ↔ UAE', bars: [40, 57, 63, 72, 68, 81], rows: ['Anfa · MAD', 'Saadiyat · AED', 'Viewing to plan'] }
    }
  },
  ar: {
    eyebrow: 'مساحات مخصّصة',
    title: 'اختر مساحتك',
    lead: 'كل مهنة تدخل من قراءتها الخاصة: التفويضات، الزيارات، الثروة، البرامج أو الاقتناء.',
    open: 'ادخل المساحة',
    path: 'عرض المسار',
    roles: {
      agency: { label: 'للوكالات', hint: 'المقاعد والعملاء والتفويضات', href: '/pour-agences', workspace: '/workspace/agence' },
      agent: { label: 'للوكلاء', hint: 'المسار والزيارات', href: '/pour-agents', workspace: '/workspace/agent' },
      owner: { label: 'للملّاك', hint: 'السعر والتفويض والقناة', href: '/pour-proprietaires', workspace: '/workspace/proprietaire' },
      developer: { label: 'للمطوّرين', hint: 'البرامج والمخزون', href: '/pour-promoteurs', workspace: '/workspace/promoteur' },
      buyer: { label: 'للمشترين', hint: 'البحث والقائمة المختصرة', href: '/pour-acheteurs', workspace: '/workspace/acheteur' }
    },
    preview: {
      agency: { kicker: 'مساحة الوكالة', title: 'مسار متعدد المدن', metric: '5 مقاعد', bars: [42, 68, 54, 86, 61, 74], rows: ['تفويض أنفا · زيارة', 'عميل مغاربة العالم · مؤهل', 'عرض بوسكورة'] },
      agent: { kicker: 'مساحة الوكيل', title: 'زيارات اليوم', metric: '3 مواعيد', bars: [36, 58, 80, 49, 72, 64], rows: ['10:30 · غوتييه', '14:00 · المارينا', '17:15 · النخيل'] },
      owner: { kicker: 'مساحة المالك', title: 'تفويض جارٍ', metric: 'تقدير ذكي', bars: [48, 52, 60, 66, 71, 78], rows: ['تقدير إرشادي', 'قناة الوكالة', 'عروض واردة'] },
      developer: { kicker: 'مساحة المطوّر', title: 'مخزون البرنامج', metric: 'وحدات', bars: [70, 62, 55, 48, 41, 36], rows: ['متاح', 'محجوز', 'التسليم'] },
      buyer: { kicker: 'مساحة المشتري', title: 'قائمة الممر', metric: 'الدار البيضاء ↔ الإمارات', bars: [40, 57, 63, 72, 68, 81], rows: ['أنفا · درهم', 'السعديات · درهم إماراتي', 'زيارة للتخطيط'] }
    }
  }
} as const;

export function PersonaStrip() {
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  const t = COPY[locale];
  const reduce = useReducedMotion();
  const [role, setRole] = useState<RoleId>('agency');
  const current = t.roles[role];
  const preview = t.preview[role];
  const bars = useMemo(() => preview.bars, [preview.bars]);

  return (
    <section id="espaces" className="border-y border-[#E5E1D8] bg-[#FAF9F6]" aria-labelledby="persona-strip-title">
      <div className="mx-auto max-w-[1180px] px-4 py-12 md:px-8 md:py-16">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C5852]">{t.eyebrow}</p>
        <div className="mt-3 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <h2 id="persona-strip-title" className="font-display text-3xl font-semibold tracking-tight text-[#111111] md:text-4xl">
            {t.title}
          </h2>
          <p className="max-w-xl text-sm leading-6 text-[#5C5852]">{t.lead}</p>
        </div>

        <div className="mt-8 flex gap-2 overflow-x-auto pb-1 no-scrollbar" role="tablist" aria-label={t.title}>
          {ROLES.map((id) => {
            const active = id === role;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setRole(id)}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
                  active ? 'bg-ink text-white' : 'border border-[#E5E1D8] bg-white text-[#111111] hover:border-[#111111]'
                }`}
              >
                {t.roles[id].label}
              </button>
            );
          })}
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="glass overflow-hidden rounded-[28px] p-5 md:p-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={role}
                initial={reduce ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">{preview.kicker}</p>
                    <h3 className="mt-2 font-display text-2xl font-semibold tracking-tight">{preview.title}</h3>
                  </div>
                  <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold shadow-sm">{preview.metric}</span>
                </div>
                <div className="mt-6 flex h-28 items-end gap-2">
                  {bars.map((height, index) => (
                    <motion.span
                      key={`${role}-${index}`}
                      className="flex-1 rounded-full bg-cobalt"
                      initial={reduce ? false : { height: 8 }}
                      animate={{ height: `${height}%` }}
                      transition={{ duration: 0.45, delay: reduce ? 0 : index * 0.04, ease: EDITORIAL_EASE }}
                      style={{ opacity: 0.4 + height / 180 }}
                    />
                  ))}
                </div>
                <ul className="mt-5 space-y-2">
                  {preview.rows.map((row) => (
                    <li key={row} className="flex items-center justify-between rounded-2xl bg-white/80 px-3 py-2 text-sm">
                      <span>{row}</span>
                      <span className="h-2 w-2 rounded-full bg-cobalt" />
                    </li>
                  ))}
                </ul>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="flex flex-col justify-between rounded-[28px] border border-[#E5E1D8] bg-white p-5 shadow-card md:p-6">
            <div>
              <p className="text-sm font-semibold">{current.label}</p>
              <p className="mt-2 text-sm leading-6 text-muted">{current.hint}</p>
            </div>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row lg:flex-col">
              <Link href={current.href} className="btn-primary">
                {t.path}
              </Link>
              <Link href={current.workspace} className="btn-secondary">
                {t.open}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
