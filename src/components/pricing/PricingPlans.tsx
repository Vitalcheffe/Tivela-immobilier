'use client';

import { useEffect, useMemo, useState } from 'react';
import { useLocale } from 'next-intl';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check } from 'lucide-react';
import { PRICING_COPY } from '@/components/pricing/copy';
import { UpgradeModal, type UpgradeIntent } from '@/components/pricing/UpgradeModal';
import { useCurrency } from '@/components/providers/CurrencyProvider';
import { EDITORIAL_EASE } from '@/components/motion/ease';
import {
  ADDON_PLANS,
  AGENCE_PRO_MONTHLY_MAD,
  DEFAULT_COMMISSION_RATE,
  DEFAULT_SALE_PRICE_MAD,
  PRICING_CURRENCIES,
  asPricingLocale,
  billedMad,
  displayMonthlyMad,
  formatPlanAmount,
  getPlan,
  isPricingCurrency,
  yearsCoveredByCommission,
  type BillingInterval,
  type PlanId,
  type PricingCurrency
} from '@/lib/pricing';

type Audience = 'agent' | 'agency' | 'developer' | 'seller';

const AUDIENCES: Audience[] = ['agent', 'agency', 'developer', 'seller'];

const EXPERIENCE = {
  fr: {
    choose: 'Votre métier',
    from: 'À partir de',
    reveal: 'Voir l’offre',
    consult: 'Consultation privée',
    consultLead: 'Les paliers Elite et Promoteur s’ouvrent sur dossier, pas sur une grille publique.',
    monthly: 'Mensuel',
    annual: 'Annuel −20%',
    outcomes: {
      agent: { title: 'Closer seul, avec un profil vérifié', points: ['Profil public vérifié', 'Pitches vendeurs chaque mois', 'CRM Kanban'] },
      agency: { title: 'Une équipe, un pipeline, des sièges', points: ['Sièges équipe', 'Contacts vendeurs prioritaires', 'Analytics de closing'] },
      developer: { title: 'Lancer un programme sans perdre le stock', points: ['Page programme', 'Stock temps réel', 'Leads Maroc / MRE / EAU'] },
      seller: { title: 'Présenter un mandat, puis ouvrir les contacts', points: ['Mise en scène éditoriale', 'Lead qualifié à l’unité', 'Suivi workspace'] }
    },
    labels: { agent: 'Agent', agency: 'Agence', developer: 'Promoteur', seller: 'Vendeur' }
  },
  en: {
    choose: 'Your role',
    from: 'From',
    reveal: 'See the offer',
    consult: 'Private consultation',
    consultLead: 'Elite and Developer open on a private file, not on a public price grid.',
    monthly: 'Monthly',
    annual: 'Annual −20%',
    outcomes: {
      agent: { title: 'Close on your own, with a verified profile', points: ['Public verified profile', 'Monthly seller pitches', 'Kanban CRM'] },
      agency: { title: 'One team, one pipeline, named seats', points: ['Team seats', 'Priority seller contacts', 'Closing analytics'] },
      developer: { title: 'Launch a programme without losing stock', points: ['Programme page', 'Live inventory', 'Morocco / MRE / UAE leads'] },
      seller: { title: 'Present a mandate, then open contacts', points: ['Editorial staging', 'Single qualified lead', 'Workspace follow-up'] }
    },
    labels: { agent: 'Agent', agency: 'Agency', developer: 'Developer', seller: 'Seller' }
  },
  ar: {
    choose: 'مهنتكم',
    from: 'ابتداءً من',
    reveal: 'عرض الباقة',
    consult: 'استشارة خاصة',
    consultLead: 'باقات النخبة والمطوّر تُفتح بملف خاص، لا بشبكة أسعار عامة.',
    monthly: 'شهري',
    annual: 'سنوي −20%',
    outcomes: {
      agent: { title: 'أغلق وحدك بملف موثّق', points: ['ملف عام موثّق', 'عروض بائعين شهرية', 'CRM كانبان'] },
      agency: { title: 'فريق واحد ومسار ومقاعد', points: ['مقاعد الفريق', 'جهات اتصال البائعين ذات الأولوية', 'تحليلات الإغلاق'] },
      developer: { title: 'أطلق برنامجاً دون فقدان المخزون', points: ['صفحة البرنامج', 'مخزون لحظي', 'عملاء المغرب ومغاربة العالم والإمارات'] },
      seller: { title: 'قدّم التفويض ثم افتح جهات الاتصال', points: ['عرض تحريري', 'عميل مؤهل بالوحدة', 'متابعة في المساحة'] }
    },
    labels: { agent: 'وكيل', agency: 'وكالة', developer: 'مطوّر', seller: 'بائع' }
  }
} as const;

const ENTRY_PLAN: Record<Audience, PlanId> = {
  agent: 'agent_independant',
  agency: 'agence_pro',
  developer: 'promoteur',
  seller: 'pack_mise_en_scene'
};

const TOP_TIER: Partial<Record<Audience, PlanId>> = {
  agency: 'agence_elite',
  developer: 'promoteur'
};

export function PricingPlans() {
  const locale = asPricingLocale(useLocale());
  const copy = PRICING_COPY[locale];
  const ui = EXPERIENCE[locale];
  const reduce = useReducedMotion();
  const { rates, code, setCode } = useCurrency();
  const [audience, setAudience] = useState<Audience>('agency');
  const [revealed, setRevealed] = useState(true);
  const [billing, setBilling] = useState<BillingInterval>('monthly');
  const [currency, setCurrency] = useState<PricingCurrency>(isPricingCurrency(code) ? code : 'MAD');
  const [salePriceMad, setSalePriceMad] = useState(DEFAULT_SALE_PRICE_MAD);
  const [commissionPct, setCommissionPct] = useState(DEFAULT_COMMISSION_RATE * 100);
  const [intent, setIntent] = useState<UpgradeIntent | null>(null);

  useEffect(() => {
    if (isPricingCurrency(code)) setCurrency(code);
  }, [code]);

  const annualProMad = billedMad(
    { id: 'agence_pro', monthlyMad: AGENCE_PRO_MONTHLY_MAD, onceMad: null, recommended: true, seats: 5, subscription: true },
    'annual'
  );
  const years = yearsCoveredByCommission(salePriceMad, commissionPct / 100, annualProMad);
  const entry = audience ? getPlan(ENTRY_PLAN[audience]) : null;
  const top = audience ? TOP_TIER[audience] : undefined;
  const entryCopy = audience ? copy.plans[ENTRY_PLAN[audience]] : null;
  const fromAmount = useMemo(() => {
    if (!entry) return null;
    if (!entry.subscription) return entry.onceMad ?? 0;
    return displayMonthlyMad(entry, billing);
  }, [entry, billing]);

  function chooseCurrency(next: PricingCurrency) {
    setCurrency(next);
    setCode(next);
  }

  function selectAudience(next: Audience) {
    setAudience(next);
    setRevealed(true);
  }

  return (
    <div className="space-y-12">
      <div className="grid gap-3 md:grid-cols-4">
        {AUDIENCES.map((id) => {
          const plan = getPlan(ENTRY_PLAN[id]);
          const amount = plan.subscription ? plan.monthlyMad ?? 0 : plan.onceMad ?? 0;
          return (
            <button
              key={`price-${id}`}
              type="button"
              onClick={() => selectAudience(id)}
              className="rounded-[24px] border border-line bg-white p-4 text-start shadow-card"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{ui.labels[id]}</p>
              {id === 'developer' ? (
                <p className="mt-2 font-display text-2xl font-semibold">{ui.consult}</p>
              ) : (
                <p className="mt-2 font-display text-2xl font-semibold tabular-nums">
                  {ui.from} {formatPlanAmount(amount, currency, locale, rates)}
                </p>
              )}
            </button>
          );
        })}
      </div>

      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">{ui.choose}</p>
        <div className="mt-4 flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {AUDIENCES.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => selectAudience(id)}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold ${
                audience === id ? 'bg-ink text-white' : 'border border-line bg-white text-ink'
              }`}
            >
              {ui.labels[id]}
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {audience ? (
          <motion.section
            key={audience}
            initial={reduce ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: EDITORIAL_EASE }}
            className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]"
          >
            <article className="rounded-[28px] bg-white p-6 shadow-card md:p-8">
              <h2 className="font-display text-3xl font-semibold tracking-tight">
                {ui.outcomes[audience].title}
              </h2>
              <ul className="mt-6 space-y-3">
                {ui.outcomes[audience].points.map((point) => (
                  <li key={point} className="flex gap-2 text-sm leading-6">
                    <Check size={16} className="mt-0.5 shrink-0 text-yield" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </article>

            <article className="glass rounded-[28px] p-6 md:p-8">
              {revealed && entry && entryCopy && fromAmount !== null ? (
                <>
                  {audience !== 'developer' ? (
                    <>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        {audience !== 'seller' ? (
                          <div className="inline-flex rounded-full border border-line bg-white p-1">
                            {(['monthly', 'annual'] as const).map((value) => (
                              <button
                                key={value}
                                type="button"
                                onClick={() => setBilling(value)}
                                className={`rounded-full px-3 py-1.5 text-xs font-semibold ${billing === value ? 'bg-ink text-white' : 'text-muted'}`}
                              >
                                {value === 'monthly' ? ui.monthly : ui.annual}
                              </button>
                            ))}
                          </div>
                        ) : (
                          <span />
                        )}
                        <div className="inline-flex gap-1">
                          {PRICING_CURRENCIES.map((item) => (
                            <button
                              key={item}
                              type="button"
                              onClick={() => chooseCurrency(item)}
                              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${currency === item ? 'bg-ink text-white' : 'text-muted'}`}
                            >
                              {item}
                            </button>
                          ))}
                        </div>
                      </div>
                      <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">{ui.from}</p>
                      <p className="mt-2 text-4xl font-semibold tabular-nums tracking-tight">
                        {formatPlanAmount(fromAmount, currency, locale, rates)}
                        <span className="ms-2 text-sm font-medium text-muted">
                          {entry.subscription ? copy.perMonth : copy.oneShot}
                        </span>
                      </p>
                      <p className="mt-2 text-sm text-muted">{entryCopy.pitch}</p>
                      <button
                        type="button"
                        className="btn-primary mt-6"
                        onClick={() => setIntent({ plan: entry.id, interval: entry.subscription ? billing : 'once', currency })}
                      >
                        {entryCopy.cta}
                      </button>
                    </>
                  ) : (
                    <>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">{ui.consult}</p>
                      <h3 className="mt-3 font-display text-2xl font-semibold">{copy.plans.promoteur.name}</h3>
                      <p className="mt-3 text-sm leading-6 text-muted">{ui.consultLead}</p>
                      <button
                        type="button"
                        className="btn-primary mt-6"
                        onClick={() => setIntent({ plan: 'promoteur', interval: 'monthly', currency, consult: true })}
                      >
                        {ui.consult}
                      </button>
                    </>
                  )}

                  {top && audience === 'agency' ? (
                    <div className="mt-8 border-t border-white/70 pt-6">
                      <p className="text-sm font-semibold">{copy.plans[top].name}</p>
                      <p className="mt-2 text-sm text-muted">{ui.consultLead}</p>
                      <button
                        type="button"
                        className="btn-secondary mt-4"
                        onClick={() => setIntent({ plan: top, interval: billing, currency, consult: true })}
                      >
                        {ui.consult}
                      </button>
                    </div>
                  ) : null}

                  {audience === 'seller' ? (
                    <div className="mt-8 space-y-3 border-t border-white/70 pt-6">
                      {ADDON_PLANS.map((plan) => (
                        <button
                          key={plan.id}
                          type="button"
                          className="flex w-full items-center justify-between rounded-2xl bg-white px-4 py-3 text-start text-sm font-semibold"
                          onClick={() => setIntent({ plan: plan.id, interval: 'once', currency })}
                        >
                          <span>{copy.plans[plan.id].name}</span>
                          <span className="tabular-nums text-muted">
                            {ui.from} {formatPlanAmount(plan.onceMad ?? 0, currency, locale, rates)}
                          </span>
                        </button>
                      ))}
                    </div>
                  ) : null}
                </>
              ) : (
                <p className="text-sm leading-6 text-muted">{ui.outcomes[audience].title}</p>
              )}
            </article>
          </motion.section>
        ) : (
          <motion.p
            key="empty"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-[28px] border border-line bg-white px-5 py-8 text-sm text-muted"
          >
            {copy.subtitle}
          </motion.p>
        )}
      </AnimatePresence>

      {audience === 'agency' && revealed ? (
        <section className="rounded-[28px] border border-line bg-white p-6 md:p-8">
          <p className="eyebrow">{copy.roiEyebrow}</p>
          <h2 className="mt-3 max-w-3xl font-display text-3xl font-semibold tracking-tight">{copy.roiTitle}</h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">{copy.roiLead}</p>
          <div className="mt-8 grid gap-6 md:grid-cols-[1.2fr_0.8fr]">
            <div className="space-y-5">
              <label className="block">
                <span className="field-label">{copy.roiPrice}</span>
                <input type="range" min={3_000_000} max={20_000_000} step={100_000} value={salePriceMad} onChange={(event) => setSalePriceMad(Number(event.target.value))} className="w-full accent-ink" />
                <span className="mt-2 block text-sm font-semibold tabular-nums">{formatPlanAmount(salePriceMad, currency, locale, rates)}</span>
              </label>
              <label className="block">
                <span className="field-label">{copy.roiRate}</span>
                <input type="range" min={1.5} max={4} step={0.1} value={commissionPct} onChange={(event) => setCommissionPct(Number(event.target.value))} className="w-full accent-ink" />
                <span className="mt-2 block text-sm font-semibold tabular-nums">{commissionPct.toFixed(1)}%</span>
              </label>
            </div>
            <div className="rounded-[28px] bg-ink p-6 text-white">
              <p className="text-sm text-white/70">{copy.roiResult}</p>
              <p className="mt-3 text-5xl font-semibold tabular-nums tracking-tight">{years.toFixed(1)}</p>
              <p className="mt-2 text-sm text-white/70">{copy.roiYears}</p>
            </div>
          </div>
        </section>
      ) : null}

      <section>
        <p className="eyebrow">{copy.faqEyebrow}</p>
        <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight">{copy.faqTitle}</h2>
        <div className="mt-8 divide-y divide-line border-y border-line">
          {copy.faq.map((item) => (
            <details key={item.q} className="group py-5">
              <summary className="cursor-pointer list-none text-base font-semibold tracking-tight">{item.q}</summary>
              <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted">{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      <UpgradeModal open={Boolean(intent)} intent={intent} onClose={() => setIntent(null)} />
    </div>
  );
}
