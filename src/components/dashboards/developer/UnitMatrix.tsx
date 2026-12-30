'use client';

import { useEffect, useMemo, useState } from 'react';
import { developerCopy } from './copy';
import { formatMoney, type DashLocale } from './locale';
import {
  convertAmount,
  goldenVisaEligible,
  paymentBreakdown,
  type DeveloperProgram,
  type DisplayCurrency,
  type OffPlanUnit,
  type PaymentPlanId,
  type UnitStatus,
  type UnitTypology
} from './model';
import { DevCard, DevEyebrow, DevPill } from './ui';

const STATUSES: UnitStatus[] = ['disponible', 'optionne', 'reserve', 'vendu'];
const TYPES: UnitTypology[] = ['villa', 'penthouse', '2br', '3br'];
const PLANS: PaymentPlanId[] = ['60/40', '80/20', 'post'];

export function UnitMatrix({
  locale,
  program,
  units,
  currency,
  onStatus,
  compact = false
}: {
  locale: DashLocale;
  program: DeveloperProgram;
  units: OffPlanUnit[];
  currency: DisplayCurrency;
  onStatus: (id: string, status: UnitStatus) => void;
  compact?: boolean;
}) {
  const copy = developerCopy(locale);
  const [phase, setPhase] = useState('all');
  const [typology, setTypology] = useState<'all' | UnitTypology>('all');
  const [status, setStatus] = useState<'all' | UnitStatus>('all');
  const [golden, setGolden] = useState<'all' | 'eligible'>('all');
  const [maxPrice, setMaxPrice] = useState<number | ''>('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [plan, setPlan] = useState<PaymentPlanId>('60/40');

  const programUnits = units.filter((u) => u.programId === program.id);
  const filtered = useMemo(() => {
    return programUnits.filter((unit) => {
      if (phase !== 'all' && unit.phase !== phase) return false;
      if (typology !== 'all' && unit.typology !== typology) return false;
      if (status !== 'all' && unit.status !== status) return false;
      const price = convertAmount(unit.priceNative, program.currency, currency);
      if (maxPrice !== '' && price > maxPrice) return false;
      if (golden === 'eligible' && goldenVisaEligible(unit, program) !== true) return false;
      return true;
    });
  }, [programUnits, phase, typology, status, maxPrice, golden, program, currency]);

  useEffect(() => {
    setPhase('all');
    setTypology('all');
    setStatus('all');
    setGolden('all');
    setMaxPrice('');
    setSelectedId(null);
  }, [program.id]);

  const selected = programUnits.find((u) => u.id === selectedId) ?? null;
  const breakdown = selected ? paymentBreakdown(convertAmount(selected.priceNative, program.currency, currency), plan) : null;

  function typeLabel(t: UnitTypology) {
    if (t === 'villa') return copy.villa;
    if (t === 'penthouse') return copy.penthouse;
    if (t === '2br') return copy.twoBr;
    return copy.threeBr;
  }

  return (
    <DevCard>
      <DevEyebrow>{copy.matrixEyebrow}</DevEyebrow>
      <h2 className="mt-2 font-display text-2xl tracking-tight md:text-3xl">{copy.matrixTitle}</h2>

      <div className={`mt-5 grid gap-3 ${compact ? 'md:grid-cols-3' : 'md:grid-cols-5'}`}>
        <label className="block">
          <span className="mb-1 block text-[11px] font-semibold text-[#736E66]">{copy.building}</span>
          <select className="input" value={phase} onChange={(e) => setPhase(e.target.value)}>
            <option value="all">{copy.all}</option>
            {program.phases.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-[11px] font-semibold text-[#736E66]">{copy.typology}</span>
          <select className="input" value={typology} onChange={(e) => setTypology(e.target.value as 'all' | UnitTypology)}>
            <option value="all">{copy.all}</option>
            {TYPES.map((t) => (
              <option key={t} value={t}>
                {typeLabel(t)}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-[11px] font-semibold text-[#736E66]">{copy.status}</span>
          <select className="input" value={status} onChange={(e) => setStatus(e.target.value as 'all' | UnitStatus)}>
            <option value="all">{copy.all}</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {copy[s]}
              </option>
            ))}
          </select>
        </label>
        {!compact ? (
          <label className="block">
            <span className="mb-1 block text-[11px] font-semibold text-[#736E66]">{copy.price}</span>
            <input
              className="input"
              type="number"
              min={0}
              placeholder={currency}
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value === '' ? '' : Number(e.target.value))}
            />
          </label>
        ) : null}
        <label className="block">
          <span className="mb-1 block text-[11px] font-semibold text-[#736E66]">{copy.golden}</span>
          <select
            className="input"
            value={program.country === 'AE' ? golden : 'all'}
            disabled={program.country !== 'AE'}
            onChange={(e) => setGolden(e.target.value as 'all' | 'eligible')}
          >
            <option value="all">{program.country === 'AE' ? copy.all : copy.goldenNa}</option>
            {program.country === 'AE' ? <option value="eligible">{copy.goldenYes}</option> : null}
          </select>
        </label>
      </div>

      {filtered.length === 0 ? (
        <p className="mt-6 text-sm text-[#736E66]">{copy.empty}</p>
      ) : (
        <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
          {filtered.map((unit) => {
            const price = convertAmount(unit.priceNative, program.currency, currency);
            const visa = goldenVisaEligible(unit, program);
            const active = unit.id === selectedId;
            return (
              <button
                key={unit.id}
                type="button"
                onClick={() => setSelectedId(unit.id)}
                className={`rounded-2xl border p-3 text-start transition ${
                  active ? 'border-[#111111] bg-[#111111] text-white' : 'border-[#E7E3DC] bg-[#FAF9F6] text-[#111111]'
                }`}
              >
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] opacity-70">
                  {copy.lot} {unit.code}
                </p>
                <p className="mt-1 text-sm font-semibold">{typeLabel(unit.typology)}</p>
                <p className={`mt-1 text-xs tabular-nums ${active ? 'text-white/75' : 'text-[#736E66]'}`}>{formatMoney(price, currency, locale)}</p>
                <p className={`mt-2 text-[10px] uppercase tracking-[0.12em] ${active ? 'text-white/70' : 'text-[#736E66]'}`}>{copy[unit.status]}</p>
                {visa === true ? <p className={`mt-1 text-[10px] ${active ? 'text-emerald-200' : 'text-emerald-800'}`}>{copy.goldenYes}</p> : null}
              </button>
            );
          })}
        </div>
      )}

      {selected && breakdown ? (
        <div className="mt-5 rounded-[24px] border border-[#E7E3DC] bg-[#FAF9F6] p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-sm font-semibold">
                {copy.lot} {selected.code} · {typeLabel(selected.typology)} · {selected.surfaceSqm} m²
              </p>
              <p className="mt-1 text-xs text-[#736E66]">
                {selected.phase} · {formatMoney(convertAmount(selected.priceNative, program.currency, currency), currency, locale)}
              </p>
            </div>
            <DevPill tone={selected.status === 'vendu' ? 'emerald' : 'slate'}>{copy[selected.status]}</DevPill>
          </div>

          <p className="mt-3 text-xs text-[#736E66]">
            {goldenVisaEligible(selected, program) == null
              ? copy.goldenNa
              : goldenVisaEligible(selected, program)
                ? copy.goldenYes
                : copy.goldenNo}
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {STATUSES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => onStatus(selected.id, s)}
                className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
                  selected.status === s ? 'border-[#111111] bg-[#111111] text-white' : 'border-[#E7E3DC] bg-white'
                }`}
              >
                {copy[s]}
              </button>
            ))}
          </div>

          <p className="mt-4 text-xs font-semibold uppercase tracking-[0.14em] text-[#736E66]">{copy.payment}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {PLANS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPlan(p)}
                className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
                  plan === p ? 'border-[#111111] bg-[#111111] text-white' : 'border-[#E7E3DC] bg-white'
                }`}
              >
                {p === '60/40' ? copy.plan6040 : p === '80/20' ? copy.plan8020 : copy.planPost}
              </button>
            ))}
          </div>
          <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
            <div>
              {copy.booking} {breakdown.bookingPct}% · {formatMoney(breakdown.booking, currency, locale)}
            </div>
            <div>
              {copy.construction} {breakdown.constructionPct}% · {formatMoney(breakdown.construction, currency, locale)}
            </div>
            <div>
              {copy.handover} {breakdown.handoverPct}% · {formatMoney(breakdown.handover, currency, locale)}
            </div>
            {breakdown.afterPct > 0 ? (
              <div>
                {copy.after} {breakdown.afterPct}% · {formatMoney(breakdown.after, currency, locale)}
              </div>
            ) : null}
          </dl>
        </div>
      ) : null}
    </DevCard>
  );
}
