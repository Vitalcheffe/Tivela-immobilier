'use client';

import { useMemo, useState } from 'react';
import {
  MONTHLY_COMMISSION,
  PIPELINE_STAGES,
  ZONE_CONVERSION,
  estimatedCommission,
  loc,
  type DealCurrency,
  type WorkspaceDeal
} from '@/lib/workspace-demo';
import { tWorkspace } from './copy';
import { SurfaceCard, formatWorkspaceMoney } from './workspace-ui';

export function WorkspaceAnalytics({ deals, locale }: { deals: WorkspaceDeal[]; locale: string }) {
  const copy = tWorkspace(locale);
  const [hoverStage, setHoverStage] = useState<string | null>(null);
  const [hoverMonth, setHoverMonth] = useState<number | null>(null);
  const [hoverZone, setHoverZone] = useState<string | null>(null);

  const stageBars = useMemo(() => {
    return PIPELINE_STAGES.map((stage) => {
      const items = deals.filter((d) => d.stage === stage.id);
      const mad = items.filter((d) => d.currency === 'MAD').reduce((s, d) => s + d.price, 0);
      const aed = items.filter((d) => d.currency === 'AED').reduce((s, d) => s + d.price, 0);
      const commission = items.reduce((s, d) => s + estimatedCommission(d), 0);
      return { ...stage, count: items.length, mad, aed, commission, weight: mad + aed * 2.6 };
    });
  }, [deals]);

  const maxWeight = Math.max(...stageBars.map((s) => s.weight), 1);
  const sparkMax = Math.max(...MONTHLY_COMMISSION.map((m) => m.mad + m.aed * 2.6), 1);
  const sparkPoints = MONTHLY_COMMISSION.map((m, i) => {
    const x = 12 + i * 52;
    const y = 78 - ((m.mad + m.aed * 2.6) / sparkMax) * 58;
    return { ...m, x, y, i };
  });
  const sparkPath = sparkPoints.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x} ${p.y}`).join(' ');
  const activeMonth = hoverMonth !== null ? sparkPoints[hoverMonth] : sparkPoints[sparkPoints.length - 1];

  return (
    <section className="mt-6">
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-stone-500">{copy.analytics}</p>
      <div className="mt-3 grid gap-3 xl:grid-cols-3">
        <SurfaceCard className="p-4">
          <h2 className="text-sm font-semibold text-[#0A0A0A]">{copy.stageValue}</h2>
          <svg viewBox="0 0 320 156" className="mt-3 h-40 w-full" role="img" aria-label={copy.stageValue}>
            {stageBars.map((bar, i) => {
              const h = Math.max(6, (bar.weight / maxWeight) * 100);
              const x = 14 + i * 50;
              const active = hoverStage === bar.id;
              return (
                <g key={bar.id} onMouseEnter={() => setHoverStage(bar.id)} onMouseLeave={() => setHoverStage(null)}>
                  <rect x={x} y={118 - h} width="28" height={h} rx="4" fill={active ? '#0A0A0A' : '#D6D3D1'} className="cursor-pointer transition-colors" />
                  <text x={x + 14} y="136" textAnchor="middle" fontSize="7" fill="#78716C">
                    {loc(bar.label, locale).split(' ')[0]}
                  </text>
                </g>
              );
            })}
          </svg>
          <p className="min-h-[2.5rem] text-xs text-stone-500">
            {hoverStage
              ? stageReadout(stageBars.find((s) => s.id === hoverStage)!, locale)
              : copy.hoverStage}
          </p>
        </SurfaceCard>

        <SurfaceCard className="p-4">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-sm font-semibold text-[#0A0A0A]">{copy.velocity}</h2>
            <p className="text-[11px] tabular-nums text-stone-500">
              {activeMonth.month} · {formatWorkspaceMoney(activeMonth.mad, 'MAD', locale)}
            </p>
          </div>
          <svg viewBox="0 0 320 100" className="mt-3 h-28 w-full" role="img" aria-label={copy.velocity}>
            <path d={sparkPath} fill="none" stroke="#0A0A0A" strokeWidth="1.8" />
            {sparkPoints.map((p) => (
              <g key={p.month} onMouseEnter={() => setHoverMonth(p.i)} onMouseLeave={() => setHoverMonth(null)}>
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={hoverMonth === p.i ? 4.5 : 3}
                  fill={hoverMonth === p.i ? '#0A0A0A' : '#fff'}
                  stroke="#0A0A0A"
                  strokeWidth="1.4"
                  className="cursor-pointer"
                />
                <text x={p.x} y="92" textAnchor="middle" fontSize="8" fill="#78716C">
                  {p.month}
                </text>
              </g>
            ))}
          </svg>
          <p className="text-xs tabular-nums text-stone-500">{formatWorkspaceMoney(activeMonth.aed, 'AED' as DealCurrency, locale)}</p>
        </SurfaceCard>

        <SurfaceCard className="p-4">
          <h2 className="text-sm font-semibold text-[#0A0A0A]">{copy.conversion}</h2>
          <ul className="mt-4 space-y-3">
            {ZONE_CONVERSION.map((row) => {
              const active = hoverZone === row.zone;
              return (
                <li
                  key={row.zone}
                  onMouseEnter={() => setHoverZone(row.zone)}
                  onMouseLeave={() => setHoverZone(null)}
                  className="cursor-default"
                >
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className={active ? 'font-semibold text-[#0A0A0A]' : 'text-stone-600'}>{row.zone}</span>
                    <span className="tabular-nums text-[#0A0A0A]">{Math.round(row.rate * 100)}%</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-[#F4F3EF]">
                    <div
                      className={`h-full rounded-full transition-all ${active ? 'bg-[#0A0A0A]' : 'bg-stone-400'}`}
                      style={{ width: `${row.rate * 100}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </SurfaceCard>
      </div>
    </section>
  );
}

function stageReadout(
  bar: { label: { fr: string; en: string; ar: string }; count: number; mad: number; aed: number },
  locale: string
) {
  const bits = [loc(bar.label, locale), `${bar.count}`];
  if (bar.mad) bits.push(formatWorkspaceMoney(bar.mad, 'MAD', locale));
  if (bar.aed) bits.push(formatWorkspaceMoney(bar.aed, 'AED', locale));
  return bits.join(' · ');
}
