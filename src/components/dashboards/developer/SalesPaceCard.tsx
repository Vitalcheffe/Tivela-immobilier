'use client';

import { useCallback, useEffect, useState } from 'react';
import { developerCopy } from './copy';
import type { DashLocale } from './locale';
import { DevCard, DevEyebrow, DevPill } from './ui';
import { authedFetch } from '@/lib/workspace-api';
import { funnelStageLabel, type FunnelStage, type SalesPace } from '@/features/developer/sales-pace';

/* ------------------------------------------------------------------ */
/* Entonnoir ventes : vues → leads → visites → réservations →          */
/* signatures, tout issu de la base. Le rythme hebdo des               */
/* réservations donne la projection « soldé dans X mois » —            */
/* honnête : sans rythme, pas de projection.                           */
/* ------------------------------------------------------------------ */

export function SalesPaceCard({ locale, projectId }: { locale: DashLocale; projectId: string }) {
  const copy = developerCopy(locale);
  const [pace, setPace] = useState<SalesPace | null>(null);

  const load = useCallback(async () => {
    const res = await authedFetch(`/api/workspace/programmes/${projectId}/sales-pace`);
    if (!res || !res.ok) return;
    const data = (await res.json()) as SalesPace;
    setPace(data);
  }, [projectId]);

  useEffect(() => {
    void load();
  }, [load]);

  const maxCount = pace ? Math.max(1, ...pace.stages.map((stage) => stage.count)) : 1;

  function bar(stage: FunnelStage) {
    const width = Math.max(stage.count > 0 ? 4 : 1.5, (stage.count / maxCount) * 100);
    return (
      <div key={stage.key} className="grid grid-cols-[7.5rem_1fr_auto] items-center gap-3">
        <span className="text-xs font-medium text-[#736E66]">{funnelStageLabel(stage.key, locale)}</span>
        <span className="h-7 rounded-full bg-[#EDEAE2]">
          <span
            className={`flex h-7 items-center justify-end rounded-full pe-2 text-[11px] font-semibold ${stage.count > 0 ? 'bg-[#111111] text-white' : ''}`}
            style={{ width: `${width}%` }}
          >
            {stage.count > 0 ? stage.count.toLocaleString(locale === 'ar' ? 'ar-MA-u-nu-latn' : locale === 'en' ? 'en-GB' : 'fr-FR') : ''}
          </span>
        </span>
        <span className="min-w-[3.5rem] text-end text-[11px] tabular-nums text-[#736E66]">
          {stage.conversionFromPrev != null ? `→ ${stage.conversionFromPrev} %` : ''}
        </span>
      </div>
    );
  }

  return (
    <DevCard>
      <DevEyebrow>{copy.salesPaceEyebrow}</DevEyebrow>
      <h2 className="mt-2 font-display text-2xl tracking-tight md:text-3xl">{copy.salesPaceTitle}</h2>

      {pace == null ? (
        <p className="mt-4 text-sm text-[#736E66]">{copy.salesPaceEmpty}</p>
      ) : (
        <>
          <div className="mt-5 flex flex-col gap-2.5">{pace.stages.map(bar)}</div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <DevPill>
              {pace.pacePerWeek.toLocaleString(locale === 'ar' ? 'ar-MA-u-nu-latn' : locale === 'en' ? 'en-GB' : 'fr-FR')}{' '}
              {copy.salesPacePerWeek}
            </DevPill>
            <DevPill>
              {pace.unitsRemaining} {copy.salesPaceRemaining}
            </DevPill>
          </div>

          {pace.monthsToSellout != null ? (
            <p className="mt-4 rounded-2xl bg-[#111111] px-4 py-3 text-sm font-medium text-white">
              {copy.salesPaceProjection(
                pace.monthsToSellout.toLocaleString(locale === 'ar' ? 'ar-MA-u-nu-latn' : locale === 'en' ? 'en-GB' : 'fr-FR', { maximumFractionDigits: 1 })
              )}
            </p>
          ) : pace.unitsRemaining === 0 && pace.unitsTotal > 0 ? (
            <p className="mt-4 rounded-2xl bg-[#EDEAE2] px-4 py-3 text-sm font-medium text-[#111111]">{copy.salesPaceSoldOut}</p>
          ) : (
            <p className="mt-4 text-sm text-[#736E66]">{copy.salesPaceNoProjection}</p>
          )}
        </>
      )}
    </DevCard>
  );
}
