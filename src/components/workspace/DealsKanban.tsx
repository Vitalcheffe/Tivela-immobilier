'use client';

import { useMemo, useState } from 'react';
import {
  PIPELINE_STAGES,
  estimatedCommission,
  loc,
  type DealStage,
  type WorkspaceDeal
} from '@/lib/workspace-demo';
import { tWorkspace } from './copy';
import { InitialsBadge, Money, StatusPill, formatDay, urgencyTone } from './workspace-ui';

function columnTotals(items: WorkspaceDeal[]) {
  return items.reduce(
    (acc, deal) => {
      acc[deal.currency] += deal.price;
      return acc;
    },
    { MAD: 0, AED: 0 }
  );
}

export function DealsKanban({
  deals,
  locale,
  onOpen,
  onMove
}: {
  deals: WorkspaceDeal[];
  locale: string;
  onOpen: (deal: WorkspaceDeal) => void;
  onMove: (id: string, stage: DealStage) => void;
}) {
  const copy = tWorkspace(locale);
  const [over, setOver] = useState<DealStage | null>(null);
  const grouped = useMemo(() => {
    const map = Object.fromEntries(PIPELINE_STAGES.map((s) => [s.id, [] as WorkspaceDeal[]])) as Record<DealStage, WorkspaceDeal[]>;
    for (const deal of deals) map[deal.stage].push(deal);
    return map;
  }, [deals]);

  return (
    <div className="min-w-0">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-stone-500">{copy.workspace}</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-[#0A0A0A]">{copy.pipelineTitle}</h1>
          <p className="mt-2 max-w-2xl text-sm text-stone-500">{copy.pipelineLead}</p>
        </div>
        <p className="text-sm tabular-nums text-stone-500">
          {deals.length} {copy.deals}
        </p>
      </div>

      <div className="mt-6 grid w-full min-w-0 max-w-full auto-cols-[280px] grid-flow-col gap-3 overflow-x-auto overscroll-x-contain pb-3">
        {PIPELINE_STAGES.map((stage) => {
          const items = grouped[stage.id];
          const totals = columnTotals(items);
          return (
            <section
              key={stage.id}
              onDragOver={(e) => {
                e.preventDefault();
                setOver(stage.id);
              }}
              onDragLeave={() => setOver((cur) => (cur === stage.id ? null : cur))}
              onDrop={(e) => {
                e.preventDefault();
                const id = e.dataTransfer.getData('text/plain');
                if (id) onMove(id, stage.id);
                setOver(null);
              }}
              className={`flex min-h-[420px] flex-col rounded-2xl border bg-[#F4F3EF] p-3 transition-colors ${
                over === stage.id ? 'border-[#0A0A0A] bg-[#FAFAFA]' : 'border-[#E7E5E4]'
              }`}
            >
              <div className="mb-3 h-0.5 rounded-full" style={{ background: stage.tone }} />
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-sm font-semibold text-[#0A0A0A]">{loc(stage.label, locale)}</h2>
                <span className="rounded-full bg-white px-2 py-0.5 text-[11px] tabular-nums text-stone-600">{items.length}</span>
              </div>
              <div className="mt-2 min-h-[2.1rem] space-y-0.5 text-[11px] tabular-nums text-stone-500">
                {totals.MAD > 0 ? <p>{columnMoney(totals.MAD, 'MAD', locale)}</p> : null}
                {totals.AED > 0 ? <p>{columnMoney(totals.AED, 'AED', locale)}</p> : null}
                {totals.MAD === 0 && totals.AED === 0 ? <p>—</p> : null}
              </div>

              <div className="mt-3 flex flex-1 flex-col gap-2.5">
                {items.length === 0 ? <p className="px-1 py-6 text-center text-xs text-stone-400">{copy.emptyColumn}</p> : null}
                {items.map((deal) => (
                  <article
                    key={deal.id}
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData('text/plain', deal.id);
                      e.dataTransfer.effectAllowed = 'move';
                    }}
                    className="cursor-grab rounded-xl border border-[#E7E5E4] bg-white p-3 shadow-[0_1px_0_rgba(10,10,10,0.03)] transition hover:-translate-y-0.5 hover:border-[#0A0A0A] active:cursor-grabbing"
                    onClick={() => onOpen(deal)}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-stone-400">#{deal.id}</span>
                      <StatusPill tone={urgencyTone(deal.urgency)}>
                        {copy.match} {deal.matchScore}
                      </StatusPill>
                    </div>
                    <p className="mt-2 text-sm font-semibold leading-snug text-[#0A0A0A]">{loc(deal.title, locale)}</p>
                    <div className="mt-2">
                      <span className="inline-flex rounded-full border border-[#E7E5E4] bg-[#FAFAFA] px-2 py-0.5 text-[11px] text-stone-600">
                        {deal.zone}
                      </span>
                    </div>
                    <div className="mt-3">
                      <Money amount={deal.price} currency={deal.currency} locale={locale} className="text-base font-semibold text-[#0A0A0A]" />
                      <p className="mt-0.5 text-[11px] text-stone-500">
                        {copy.commission}{' '}
                        <Money amount={estimatedCommission(deal)} currency={deal.currency} locale={locale} className="text-stone-700" />
                      </p>
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <InitialsBadge initials={deal.agent.initials} size="sm" />
                        <span className="text-[11px] text-stone-500">{deal.agent.name.split(' ')[0]}</span>
                      </div>
                      <span className="text-[11px] tabular-nums text-stone-500">{formatDay(deal.nextAction, locale)}</span>
                    </div>
                    <label className="mt-3 block" onClick={(e) => e.stopPropagation()}>
                      <span className="sr-only">{copy.moveTo}</span>
                      <select
                        className="w-full rounded-lg border border-[#E7E5E4] bg-[#FAFAFA] px-2 py-1.5 text-[11px]"
                        value={deal.stage}
                        onChange={(e) => onMove(deal.id, e.target.value as DealStage)}
                      >
                        {PIPELINE_STAGES.map((s) => (
                          <option key={s.id} value={s.id}>
                            {loc(s.label, locale)}
                          </option>
                        ))}
                      </select>
                    </label>
                  </article>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function columnMoney(amount: number, currency: 'MAD' | 'AED', locale: string) {
  const tag = locale === 'ar' ? 'ar-MA-u-nu-latn' : locale === 'en' ? 'en-GB' : 'fr-MA';
  return `${new Intl.NumberFormat(tag, { notation: 'compact', maximumFractionDigits: 1 }).format(amount)} ${currency}`;
}
