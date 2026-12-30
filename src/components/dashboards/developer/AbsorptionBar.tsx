'use client';

import { developerCopy } from './copy';
import { formatCompact, formatPct, type DashLocale } from './locale';
import { convertAmount, programKpis, type DeveloperProgram, type DisplayCurrency, type OffPlanUnit } from './model';
import { DevCard, DevEyebrow } from './ui';

export function AbsorptionBar({
  locale,
  programs,
  programId,
  onProgram,
  units,
  currency,
  onCurrency,
  source
}: {
  locale: DashLocale;
  programs: DeveloperProgram[];
  programId: string;
  onProgram: (id: string) => void;
  units: OffPlanUnit[];
  currency: DisplayCurrency;
  onCurrency: (c: DisplayCurrency) => void;
  source?: 'demo' | 'api';
}) {
  const copy = developerCopy(locale);
  const program = programs.find((p) => p.id === programId) ?? programs[0];
  const kpis = programKpis(program.id, units);
  const gdv = convertAmount(kpis.gdv, program.currency, currency);
  const realized = convertAmount(kpis.realized, program.currency, currency);

  const cards = [
    { label: copy.unitsTotal, value: String(kpis.total), formula: `${copy.formulaAbsorption}` },
    { label: copy.sold, value: String(kpis.sold), formula: copy.formulaAbsorption },
    { label: copy.reserved, value: String(kpis.reserved), formula: copy.formulaReserved },
    { label: copy.absorption, value: formatPct(kpis.absorption, locale), formula: copy.formulaAbsorption },
    { label: copy.gdv, value: formatCompact(gdv, currency, locale), formula: copy.formulaGdv },
    { label: copy.realized, value: formatCompact(realized, currency, locale), formula: copy.formulaGdv }
  ];

  return (
    <DevCard>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <DevEyebrow>{copy.launchEyebrow}</DevEyebrow>
          <h2 className="mt-2 font-display text-2xl tracking-tight md:text-3xl">{copy.launchTitle}</h2>
          {source ? <p className="mt-2 text-xs text-[#736E66]">{source === 'api' ? copy.sourceApi : copy.sourceDemo}</p> : null}
        </div>
        <div className="flex flex-wrap gap-2">
          <label className="block">
            <span className="mb-1 block text-[11px] font-semibold text-[#736E66]">{copy.project}</span>
            <select className="input min-w-[220px]" value={program.id} onChange={(e) => onProgram(e.target.value)}>
              {programs.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name[locale]}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-[11px] font-semibold text-[#736E66]">{copy.display}</span>
            <select className="input" value={currency} onChange={(e) => onCurrency(e.target.value as DisplayCurrency)}>
              <option value="MAD">MAD</option>
              <option value="AED">AED</option>
              <option value="EUR">EUR</option>
            </select>
          </label>
        </div>
      </div>

      <div className="mt-5">
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="tabular-nums text-[#736E66]">
            {copy.sold} {kpis.sold} / {kpis.total} · {copy.available} {kpis.available}
          </span>
          <span className="font-semibold tabular-nums">{formatPct(kpis.absorption, locale)}</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-[#E7E3DC]">
          <div className="h-full rounded-full bg-[#111111]" style={{ width: `${Math.min(100, kpis.absorption)}%` }} />
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => (
          <article key={card.label} className="rounded-2xl border border-[#E7E3DC] bg-[#FAF9F6] p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#736E66]">{card.label}</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums tracking-tight">{card.value}</p>
            <p className="mt-2 text-[11px] leading-relaxed text-[#736E66]">
              {copy.formula}: {card.formula}
            </p>
          </article>
        ))}
      </div>
    </DevCard>
  );
}
