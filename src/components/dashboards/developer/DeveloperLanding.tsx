'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import { AbsorptionBar } from './AbsorptionBar';
import { BrokerPool } from './BrokerPool';
import { developerCopy } from './copy';
import { InvestorLeads } from './InvestorLeads';
import type { DashLocale } from './locale';
import {
  DEFAULT_BROKERS,
  DEVELOPER_PROGRAMS,
  DEVELOPER_UNITS,
  type BrokerSeat,
  type DisplayCurrency,
  type OffPlanUnit,
  type UnitStatus
} from './model';
import { UnitMatrix } from './UnitMatrix';

export function DeveloperLanding({ locale }: { locale: DashLocale }) {
  const copy = developerCopy(locale);
  const [programId, setProgramId] = useState(DEVELOPER_PROGRAMS[0]?.id ?? '');
  const [units, setUnits] = useState<OffPlanUnit[]>(DEVELOPER_UNITS);
  const [currency, setCurrency] = useState<DisplayCurrency>('MAD');
  const [seats, setSeats] = useState<BrokerSeat[]>(DEFAULT_BROKERS);
  const program = DEVELOPER_PROGRAMS.find((p) => p.id === programId) ?? DEVELOPER_PROGRAMS[0];

  function setStatus(id: string, status: UnitStatus) {
    setUnits((prev) => prev.map((u) => (u.id === id ? { ...u, status } : u)));
  }

  return (
    <div className="bg-[#FAF9F6] text-[#111111]">
      <section className="mx-auto grid max-w-[1180px] gap-8 px-4 pb-10 pt-4 md:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#736E66]">{copy.landingEyebrow}</p>
          <h1 className="mt-4 font-display text-4xl tracking-tight md:text-6xl">
            {copy.landingBefore} <em className="font-editorial">{copy.landingAccent}</em> {copy.landingAfter}
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-[#736E66]">{copy.landingLead}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/signup?role=developer" className="inline-flex rounded-full bg-[#111111] px-5 py-3 text-sm font-semibold text-white">
              {copy.ctaSignup}
            </Link>
            <Link
              href="/workspace/promoteur"
              className="inline-flex rounded-full border border-[#E7E3DC] bg-white px-5 py-3 text-sm font-semibold"
            >
              {copy.ctaWorkspace}
            </Link>
          </div>
        </div>
        <div className="relative h-72 overflow-hidden rounded-[32px] border border-[#E7E3DC] md:h-[420px]">
          <Image
            src="/media/editorial/dubai-palm.webp"
            alt={program?.name[locale] ?? copy.landingTitle}
            fill
            className="object-cover"
            sizes="(min-width: 1024px) 520px, 100vw"
            priority
          />
        </div>
      </section>

      <section className="mx-auto max-w-[1180px] px-4 py-8 md:px-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#736E66]">{copy.previewEyebrow}</p>
        <h2 className="mt-2 font-display text-3xl tracking-tight md:text-4xl">{copy.previewTitle}</h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#736E66]">{copy.previewLead}</p>
        {program ? (
        <div className="mt-6 grid gap-6">
          <AbsorptionBar
            locale={locale}
            programs={DEVELOPER_PROGRAMS}
            programId={program.id}
            onProgram={(id) => {
              setProgramId(id);
              const next = DEVELOPER_PROGRAMS.find((p) => p.id === id);
              if (next) setCurrency(next.currency);
            }}
            units={units}
            currency={currency}
            onCurrency={setCurrency}
          />
          <UnitMatrix locale={locale} program={program} units={units} currency={currency} onStatus={setStatus} compact />
          <BrokerPool
            locale={locale}
            seats={seats}
            onToggle={(slug) => setSeats((prev) => prev.map((s) => (s.slug === slug ? { ...s, enabled: !s.enabled } : s)))}
            onCommission={(slug, pct) =>
              setSeats((prev) => prev.map((s) => (s.slug === slug ? { ...s, commissionPct: Math.min(5, Math.max(3, pct)) } : s)))
            }
          />
          <InvestorLeads locale={locale} program={program} units={units} />
        </div>
        ) : (
          <div className="mt-6 rounded-[28px] border border-[#E7E3DC] bg-white px-6 py-12 text-center">
            <p className="font-display text-2xl tracking-tight">
              {locale === 'en' ? 'No programme published yet' : locale === 'ar' ? 'لا مشروع منشور بعد' : 'Aucun programme publié pour l’instant'}
            </p>
            <Link href="/signup?role=developer" className="mt-6 inline-flex rounded-full bg-[#111111] px-5 py-3 text-sm font-semibold text-white">
              {copy.ctaSignup}
            </Link>
          </div>
        )}
      </section>

      <section className="mx-auto max-w-[1180px] px-4 py-10 md:px-6">
        <h2 className="font-display text-3xl tracking-tight">{copy.pathTitle}</h2>
        <p className="mt-3 max-w-2xl text-sm text-[#736E66]">{copy.pathLead}</p>
        <ol className="mt-6 grid gap-3 md:grid-cols-4">
          {[
            [copy.s1, copy.s1h],
            [copy.s2, copy.s2h],
            [copy.s3, copy.s3h],
            [copy.s4, copy.s4h]
          ].map(([title, hint], i) => (
            <li key={title} className="rounded-[24px] border border-[#E7E3DC] bg-white p-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#736E66]">{i + 1}</p>
              <p className="mt-2 text-base font-semibold">{title}</p>
              <p className="mt-1 text-sm text-[#736E66]">{hint}</p>
            </li>
          ))}
        </ol>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/signup?role=developer" className="inline-flex rounded-full bg-[#111111] px-5 py-3 text-sm font-semibold text-white">
            {copy.ctaSignup}
          </Link>
          <Link
            href="/workspace/promoteur"
            className="inline-flex rounded-full border border-[#E7E3DC] bg-white px-5 py-3 text-sm font-semibold"
          >
            {copy.ctaWorkspace}
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-[1180px] px-4 py-10 md:px-6">
        <h2 className="font-display text-3xl tracking-tight">{copy.faqTitle}</h2>
        <div className="mt-5 space-y-3">
          {copy.faqs.map((faq) => (
            <details key={faq.q} className="rounded-[24px] border border-[#E7E3DC] bg-white px-5 py-4">
              <summary className="cursor-pointer text-sm font-semibold">{faq.q}</summary>
              <p className="mt-2 text-sm leading-relaxed text-[#736E66]">{faq.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
