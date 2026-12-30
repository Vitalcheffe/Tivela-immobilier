'use client';

import { developerCopy } from './copy';
import { formatPct, type DashLocale } from './locale';
import { brokerConversion, brokerProfile, type BrokerSeat } from './model';
import { DevCard, DevEyebrow, DevPill } from './ui';

export function BrokerPool({
  locale,
  seats,
  onToggle,
  onCommission
}: {
  locale: DashLocale;
  seats: BrokerSeat[];
  onToggle: (slug: string) => void;
  onCommission: (slug: string, pct: number) => void;
}) {
  const copy = developerCopy(locale);

  return (
    <DevCard>
      <DevEyebrow>{copy.brokersEyebrow}</DevEyebrow>
      <h2 className="mt-2 font-display text-2xl tracking-tight md:text-3xl">{copy.brokersTitle}</h2>
      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#736E66]">{copy.brokersLead}</p>
      <p className="mt-2 text-xs text-[#736E66]">
        {copy.formula}: {copy.conversionFormula}
      </p>

      <div className="mt-5 grid gap-3 md:grid-cols-2">
        {seats.map((seat) => {
          const profile = brokerProfile(seat.slug);
          if (!profile) return null;
          return (
            <article key={seat.slug} className="rounded-[24px] border border-[#E7E3DC] bg-[#FAF9F6] p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold">{profile.name[locale]}</h3>
                  <p className="mt-1 text-xs text-[#736E66]">
                    {profile.city} · {profile.market === 'MA' ? 'Maroc' : 'UAE'}
                  </p>
                </div>
                <DevPill tone={seat.enabled ? 'emerald' : 'slate'}>{seat.enabled ? copy.enabled : copy.disabled}</DevPill>
              </div>
              <dl className="mt-3 grid grid-cols-3 gap-2 text-xs">
                <div>
                  <dt className="text-[#736E66]">{copy.leadsBrought}</dt>
                  <dd className="mt-0.5 font-semibold tabular-nums">{seat.leadsBrought}</dd>
                </div>
                <div>
                  <dt className="text-[#736E66]">{copy.closed}</dt>
                  <dd className="mt-0.5 font-semibold tabular-nums">{seat.unitsClosed}</dd>
                </div>
                <div>
                  <dt className="text-[#736E66]">{copy.conversion}</dt>
                  <dd className="mt-0.5 font-semibold tabular-nums">{formatPct(brokerConversion(seat), locale)}</dd>
                </div>
              </dl>
              <label className="mt-3 block">
                <span className="mb-1 block text-[11px] font-semibold text-[#736E66]">
                  {copy.commission} · {formatPct(seat.commissionPct, locale)}
                </span>
                <input
                  type="range"
                  min={3}
                  max={5}
                  step={0.5}
                  value={seat.commissionPct}
                  onChange={(e) => onCommission(seat.slug, Number(e.target.value))}
                  className="w-full accent-[#111111]"
                />
              </label>
              <button
                type="button"
                onClick={() => onToggle(seat.slug)}
                className="mt-3 rounded-full border border-[#111111] px-3 py-1.5 text-xs font-semibold"
              >
                {seat.enabled ? copy.removePool : copy.addPool}
              </button>
            </article>
          );
        })}
      </div>
    </DevCard>
  );
}
