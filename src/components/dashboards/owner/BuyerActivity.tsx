'use client';

import { Link } from '@/i18n/navigation';
import { useOwnerSignals } from './api';
import { ownerCopy } from './copy';
import { intlTag, type DashLocale } from './locale';
import { OwnerCard, OwnerEyebrow, OwnerPill } from './ui';

function formatWhen(value: string | null, locale: DashLocale): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat(intlTag(locale), { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
}

/**
 * Signaux acheteurs réels uniquement : leads liés aux listings pitchés du
 * vendeur (route /api/workspace/owner-signals). Aucun signal inventé ;
 * à vide, la section explique ce qui active chaque signal.
 */
export function BuyerActivity({ locale }: { locale: DashLocale }) {
  const copy = ownerCopy(locale);
  const load = useOwnerSignals();

  return (
    <OwnerCard>
      <OwnerEyebrow>{copy.activityEyebrow}</OwnerEyebrow>
      <h2 className="mt-2 font-display text-2xl tracking-tight text-[#111111] md:text-3xl">{copy.activityTitle}</h2>

      {load.loading ? (
        <div className="mt-5 h-24 animate-pulse rounded-2xl bg-[#E5E1D8]/60" />
      ) : load.signals.length === 0 ? (
        <div className="mt-5 rounded-[24px] border border-[#E5E1D8] bg-[#FAF9F6] p-6">
          <p className="font-display text-xl tracking-tight text-[#111111]">{copy.activityEmptyTitle}</p>
          <p className="mt-2 text-sm leading-relaxed text-[#736E66]">{copy.activityEmptyLead}</p>
          <ol className="mt-5 space-y-3">
            {copy.activitySteps.map((step, index) => (
              <li key={step.title} className="flex gap-3 rounded-2xl border border-[#E7E3DC] bg-white px-4 py-3">
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#736E66]">{index + 1}</span>
                <div>
                  <p className="text-sm font-semibold text-[#111111]">{step.title}</p>
                  <p className="mt-0.5 text-sm leading-relaxed text-[#736E66]">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <Link
            href="/vendre-express"
            className="mt-5 inline-flex rounded-full bg-[#111111] px-5 py-2.5 text-sm font-semibold text-white"
          >
            {copy.pitchesEmptyCta}
          </Link>
        </div>
      ) : (
        <>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-[#E7E3DC] bg-[#FAF9F6] px-4 py-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#736E66]">{copy.signalsCount}</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums">{load.signals.length}</p>
            </div>
          </div>

          <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3">
            <p className="text-sm font-semibold text-emerald-900">{copy.privacy}</p>
            <p className="mt-1 text-sm leading-relaxed text-emerald-900/80">{copy.privacyBody}</p>
          </div>

          <ul className="mt-5 divide-y divide-[#E7E3DC]">
            {load.signals.map((signal) => {
              const when = formatWhen(signal.createdAt, locale);
              return (
                <li key={signal.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#111111]">{signal.name ?? '—'}</p>
                    <p className="text-xs leading-relaxed text-[#736E66]">{signal.interest ?? '—'}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {signal.source ? <OwnerPill tone="slate">{signal.source}</OwnerPill> : null}
                    {when ? <OwnerPill tone="slate">{when}</OwnerPill> : null}
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </OwnerCard>
  );
}
