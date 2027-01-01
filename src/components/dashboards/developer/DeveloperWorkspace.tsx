'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import { AbsorptionBar } from './AbsorptionBar';
import { BrokerPool } from './BrokerPool';
import { developerCopy } from './copy';
import { DeveloperChrome } from './DeveloperChrome';
import { InvestorLeads } from './InvestorLeads';
import type { DashLocale } from './locale';
import { useDeveloperPrograms } from './api';
import { authedFetch } from '@/lib/workspace-api';
import {
  DEFAULT_BROKERS,
  type BrokerSeat,
  type DisplayCurrency,
  type OffPlanUnit,
  type UnitStatus
} from './model';
import { UnitMatrix } from './UnitMatrix';
import { PaymentTrackingDesk } from './PaymentTrackingDesk';
import { SalesPaceCard } from './SalesPaceCard';
import { SupplyDesk } from '@/components/supply/SupplyDesk';
import { CatalogDesk } from '@/components/supply/CatalogDesk';
import { LeadKanban } from '@/components/dashboards/shared/LeadKanban';
import { VisitSlotsDesk } from '@/features/visits/VisitSlotsDesk';
import { KpiBoard } from '@/components/dashboards/shared/KpiBoard';
import { BillingPanel } from '@/components/dashboards/shared/BillingPanel';
import { OnboardingChecklist } from '@/components/dashboards/shared/OnboardingChecklist';
import { DeveloperImmersiveDesk } from '@/features/offplan-immersive/DeveloperImmersiveDesk';
import { CatalogueEditor } from '@/features/catalogue/CatalogueEditor';

type Station = 1 | 2 | 3 | 4;

export function DeveloperWorkspace({ locale }: { locale: DashLocale }) {
  const copy = developerCopy(locale);
  const load = useDeveloperPrograms();
  const [programId, setProgramId] = useState(load.programs[0]?.id ?? '');
  const [units, setUnits] = useState<OffPlanUnit[]>([]);
  const [currency, setCurrency] = useState<DisplayCurrency>('MAD');
  const [seats, setSeats] = useState<BrokerSeat[]>(DEFAULT_BROKERS);
  const [station, setStation] = useState<Station>(1);

  const program = useMemo(
    () => load.programs.find((p) => p.id === programId) ?? load.programs[0],
    [load.programs, programId]
  );

  useEffect(() => {
    setUnits(load.units);
    if (!programId && load.programs[0]) setProgramId(load.programs[0].id);
  }, [load.units, load.programs, programId]);

  function setStatus(id: string, status: UnitStatus) {
    setUnits((prev) => {
      const next = prev.map((u) => (u.id === id ? { ...u, status } : u));
      const current = next.filter((unit) => unit.programId === (program?.id ?? programId));
      const raw = load.raw.find((row) => row.slug === (program?.slug ?? programId) || row.id === programId);
      if (raw?.id) {
        void authedFetch(`/api/workspace/programmes/${raw.id}`, {
          method: 'PATCH',
          body: JSON.stringify({
            units: current.map((unit) => ({
              label: unit.code,
              bedrooms: unit.bedrooms,
              surface: unit.surfaceSqm,
              price: unit.priceNative,
              status: unit.status
            }))
          })
        });
      }
      return next;
    });
  }

  function primary() {
    if (station === 1) {
      setStation(2);
      document.getElementById('dev-matrix')?.scrollIntoView({ behavior: 'smooth' });
    } else if (station === 2) {
      setStation(3);
      document.getElementById('dev-brokers')?.scrollIntoView({ behavior: 'smooth' });
    } else if (station === 3) {
      setStation(4);
      document.getElementById('dev-leads')?.scrollIntoView({ behavior: 'smooth' });
    } else {
      document.getElementById('dev-leads')?.scrollIntoView({ behavior: 'smooth' });
    }
  }

  const cta = station === 1 ? copy.ctaMatrix : station === 2 ? copy.ctaBrokers : station === 3 ? copy.ctaLeads : copy.ctaLeads;

  if (!program) {
    return (
      <DeveloperChrome locale={locale}>
        <main className="mx-auto max-w-[1180px] px-4 py-8 md:px-6 md:py-10">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#736E66]">{copy.eyebrow}</p>
          <h1 className="mt-3 font-display text-4xl tracking-tight md:text-5xl">
            {copy.workspaceTitle} <em className="font-editorial">{copy.workspaceAccent}</em>
          </h1>
          <div className="mt-8">
            <OnboardingChecklist locale={locale} />
          </div>
          <div className="mt-6">
            <Suspense fallback={null}>
              <CatalogDesk locale={locale} />
            </Suspense>
            <SupplyDesk locale={locale} mode="programme" />
          </div>
          <div className="mt-8 rounded-[28px] border border-[#E7E3DC] bg-white px-6 py-10">
            <p className="font-display text-2xl tracking-tight">
              {load.loading
                ? locale === 'en' ? 'Loading programmes…' : locale === 'ar' ? 'جار تحميل المشاريع…' : 'Chargement des programmes…'
                : locale === 'en' ? 'No programme in this workspace yet' : locale === 'ar' ? 'لا مشروع في هذا الفضاء بعد' : 'Aucun programme dans cet espace pour l’instant'}
            </p>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-[#736E66]">
              {locale === 'en'
                ? 'The launch overview appears when a programme is published for this account. No inventory is invented.'
                : locale === 'ar'
                  ? 'تظهر نظرة الإطلاق عندما يُنشر مشروع لهذا الحساب. لا يُختلق أي مخزون.'
                  : 'La vue de lancement apparaît lorsqu’un programme est publié pour ce compte. Aucun stock n’est inventé.'}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link href="/studio" className="inline-flex min-h-11 items-center rounded-full bg-[#111111] px-4 text-sm font-semibold text-white">Studio</Link>
              <Link href="/programmes" className="rounded-full border border-[#E7E3DC] px-4 py-2 text-sm font-semibold">
                {locale === 'en' ? 'Public programmes' : locale === 'ar' ? 'المشاريع العامة' : 'Programmes publics'}
              </Link>
            </div>
          </div>
        </main>
      </DeveloperChrome>
    );
  }

  return (
    <DeveloperChrome locale={locale}>
      <main className="mx-auto max-w-[1180px] px-4 py-8 md:px-6 md:py-10">
        <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#736E66]">{copy.eyebrow}</p>
            <h1 className="mt-3 font-display text-4xl tracking-tight md:text-5xl">
              {copy.workspaceTitle} <em className="font-editorial">{copy.workspaceAccent}</em>
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#736E66] md:text-base">{copy.workspaceLead}</p>
            <p className="mt-3 text-xs text-[#736E66]">{copy.demoNote}</p>
            <p className="mt-2 text-sm font-semibold tabular-nums">
              {locale === 'en' ? 'Published programmes' : locale === 'ar' ? 'المشاريع المنشورة' : 'Programmes publiés'} · {load.programs.length}
            </p>
          </div>
          <div className="relative h-44 overflow-hidden rounded-[28px] border border-[#E7E3DC] md:h-52">
            <Image src={program.image} alt={program.name[locale]} fill className="object-cover" sizes="(min-width: 1024px) 420px, 100vw" />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#111111]/70 to-transparent p-4 text-white">
              <p className="text-sm font-semibold">{program.name[locale]}</p>
              <p className="text-xs text-white/80">
                {program.zone[locale]} · {program.delivery}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8">
          <OnboardingChecklist locale={locale} />
        </div>

        <div className="mt-6">
          <Suspense fallback={null}>
            <CatalogDesk locale={locale} />
          </Suspense>
          <SupplyDesk locale={locale} mode="programme" />
          <KpiBoard locale={locale} />
          <LeadKanban locale={locale} />
          <VisitSlotsDesk locale={locale} preview={false} />
          <BillingPanel locale={locale} />
        </div>

        <div className="mt-8 rounded-[28px] border border-[#E7E3DC] bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#736E66]">{copy.primaryNow}</p>
            <button type="button" onClick={primary} className="rounded-full bg-[#111111] px-5 py-3 text-sm font-semibold text-white">
              {cta}
            </button>
          </div>
          <ol className="mt-4 grid gap-2 md:grid-cols-4">
            {[copy.s1, copy.s2, copy.s3, copy.s4].map((label, i) => {
              const id = (i + 1) as Station;
              return (
                <li key={label}>
                  <button
                    type="button"
                    onClick={() => setStation(id)}
                    className={`w-full rounded-2xl border px-3 py-3 text-start text-sm font-semibold ${
                      station === id ? 'border-[#111111] bg-[#111111] text-white' : 'border-[#E7E3DC] bg-[#FAF9F6]'
                    }`}
                  >
                    {id}. {label}
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        {program ? (
        <div className="mt-6 grid gap-6">
          <div id="dev-launch">
            <AbsorptionBar
              locale={locale}
              programs={load.programs}
              programId={program.id}
              onProgram={(id) => {
                setProgramId(id);
                const next = load.programs.find((p) => p.id === id);
                if (next) setCurrency(next.currency);
              }}
              units={units}
              currency={currency}
              onCurrency={setCurrency}
              source={load.source}
            />
          </div>
          <div id="dev-matrix">
            <UnitMatrix locale={locale} program={program} units={units} currency={currency} onStatus={setStatus} />
          </div>
          {load.raw.find((row) => row.slug === program.slug || row.id === programId)?.id ? (
            <SalesPaceCard
              locale={locale}
              projectId={String(load.raw.find((row) => row.slug === program.slug || row.id === programId)?.id)}
            />
          ) : null}
          {load.raw.find((row) => row.slug === program.slug || row.id === programId)?.id ? (
            <PaymentTrackingDesk
              locale={locale}
              projectId={String(load.raw.find((row) => row.slug === program.slug || row.id === programId)?.id)}
            />
          ) : null}
          {load.raw.find((row) => row.slug === program.slug || row.id === programId)?.id ? (
            <DeveloperImmersiveDesk
              locale={locale}
              projectId={load.raw.find((row) => row.slug === program.slug || row.id === programId)?.id ?? ''}
            />
          ) : null}
          {load.raw.find((row) => row.slug === program.slug || row.id === programId)?.id ? (
            <CatalogueEditor
              locale={locale}
              projectId={String(load.raw.find((row) => row.slug === program.slug || row.id === programId)?.id)}
              slug={program.slug}
            />
          ) : null}
          <div id="dev-brokers">
            <BrokerPool
              locale={locale}
              seats={seats}
              onToggle={(slug) => setSeats((prev) => prev.map((s) => (s.slug === slug ? { ...s, enabled: !s.enabled } : s)))}
              onCommission={(slug, pct) =>
                setSeats((prev) => prev.map((s) => (s.slug === slug ? { ...s, commissionPct: Math.min(5, Math.max(3, pct)) } : s)))
              }
            />
          </div>
          <div id="dev-leads">
            <InvestorLeads locale={locale} program={program} units={units} />
          </div>
        </div>
        ) : (
          <div className="mt-6 rounded-[28px] border border-[#E7E3DC] bg-white px-6 py-12 text-center">
            <p className="font-display text-2xl tracking-tight">
              {locale === 'en' ? 'No programme in this workspace yet' : locale === 'ar' ? 'لا مشروع في هذا الفضاء بعد' : 'Aucun programme dans cet espace pour l’instant'}
            </p>
          </div>
        )}
      </main>
    </DeveloperChrome>
  );
}
