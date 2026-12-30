'use client';

import { ownerCopy } from './copy';
import { formatMoney, intlTag, type DashLocale } from './locale';
import { BUYER_SIGNALS, VERIFIED_VIEWS, type FinanceBadge } from './model';
import { OwnerCard, OwnerEyebrow, OwnerGhostButton, OwnerPill } from './ui';

function badgeLabel(copy: ReturnType<typeof ownerCopy>, badge: FinanceBadge) {
  if (badge === 'cash') return copy.cash;
  if (badge === 'mortgage') return copy.mortgage;
  if (badge === 'mre') return copy.mre;
  return copy.golden;
}

export function BuyerActivity({
  locale,
  confirmed,
  onConfirm
}: {
  locale: DashLocale;
  confirmed: Record<string, boolean>;
  onConfirm: (id: string) => void;
}) {
  const copy = ownerCopy(locale);
  const financed = BUYER_SIGNALS.filter((b) => b.badges.includes('mortgage') || b.badges.includes('cash')).length;
  const scheduled = BUYER_SIGNALS.filter((b) => b.visitAt).length;

  return (
    <OwnerCard>
      <OwnerEyebrow>{copy.activityEyebrow}</OwnerEyebrow>
      <h2 className="mt-2 font-display text-2xl tracking-tight text-[#111111] md:text-3xl">{copy.activityTitle}</h2>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {[
          { label: copy.views, value: VERIFIED_VIEWS },
          { label: copy.financed, value: financed },
          { label: copy.scheduled, value: scheduled }
        ].map((kpi) => (
          <div key={kpi.label} className="rounded-2xl border border-[#E7E3DC] bg-[#FAF9F6] px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#736E66]">{kpi.label}</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums">{kpi.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3">
        <p className="text-sm font-semibold text-emerald-900">{copy.privacy}</p>
        <p className="mt-1 text-sm leading-relaxed text-emerald-900/80">{copy.privacyBody}</p>
      </div>

      <ul className="mt-5 divide-y divide-[#E7E3DC]">
        {BUYER_SIGNALS.map((buyer) => {
          const visit = buyer.visitAt
            ? new Intl.DateTimeFormat(intlTag(locale), { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }).format(
                new Date(buyer.visitAt)
              )
            : null;
          return (
            <li key={buyer.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E7E3DC] bg-white text-[11px] font-semibold">
                  {buyer.initials}
                </span>
                <div>
                  <p className="text-sm font-semibold text-[#111111]">
                    {buyer.name} · {buyer.city}
                  </p>
                  <p className="text-xs text-[#736E66]">
                    {formatMoney(buyer.budget, buyer.currency, locale)} · {copy.masked} {buyer.phoneMasked}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {buyer.badges.map((badge) => (
                  <OwnerPill key={badge} tone={badge === 'cash' || badge === 'mortgage' ? 'emerald' : 'slate'}>
                    {badgeLabel(copy, badge)}
                  </OwnerPill>
                ))}
                {visit ? <OwnerPill tone="slate">{visit}</OwnerPill> : null}
                {buyer.visitAt ? (
                  confirmed[buyer.id] ? (
                    <OwnerPill tone="emerald">{copy.visitConfirmed}</OwnerPill>
                  ) : (
                    <OwnerGhostButton onClick={() => onConfirm(buyer.id)}>{copy.confirmVisit}</OwnerGhostButton>
                  )
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>
    </OwnerCard>
  );
}
