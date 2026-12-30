'use client';

import { ownerCopy } from './copy';
import type { DashLocale } from './locale';
import type { OwnerStep } from './model';
import { OwnerCard, OwnerEyebrow, OwnerPrimaryButton } from './ui';

const STEPS: OwnerStep[] = [1, 2, 3, 4];

export function SellingTracker({
  locale,
  step,
  mandateAccepted,
  onStep,
  onPrimary
}: {
  locale: DashLocale;
  step: OwnerStep;
  mandateAccepted: boolean;
  onStep: (step: OwnerStep) => void;
  onPrimary: () => void;
}) {
  const copy = ownerCopy(locale);
  const labels = [copy.steps.estimate, copy.steps.compete, copy.steps.visits, copy.steps.notary];
  const cta =
    step === 1
      ? copy.ctaEstimate
      : step === 2
        ? mandateAccepted
          ? copy.ctaAccepted
          : copy.ctaCompete
        : step === 3
          ? copy.ctaVisits
          : copy.ctaNotary;

  return (
    <OwnerCard>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <OwnerEyebrow>{copy.trackerEyebrow}</OwnerEyebrow>
          <p className="mt-2 text-sm text-[#736E66]">
            {copy.stepOf} {step} / 4
          </p>
        </div>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#736E66]">{copy.primaryNow}</p>
      </div>

      <ol className="mt-5 grid gap-2 md:grid-cols-4">
        {STEPS.map((id, index) => {
          const active = id === step;
          const done = id < step;
          return (
            <li key={id}>
              <button
                type="button"
                onClick={() => onStep(id)}
                className={`w-full rounded-2xl border px-3 py-3 text-start transition ${
                  active ? 'border-[#111111] bg-[#111111] text-white' : done ? 'border-emerald-200 bg-emerald-50 text-[#111111]' : 'border-[#E7E3DC] bg-white text-[#111111]'
                }`}
              >
                <span className={`text-[11px] font-semibold uppercase tracking-[0.14em] ${active ? 'text-white/70' : 'text-[#736E66]'}`}>
                  {id}
                </span>
                <span className="mt-1 block text-sm font-semibold">{labels[index].title}</span>
                <span className={`mt-1 block text-xs ${active ? 'text-white/70' : 'text-[#736E66]'}`}>{labels[index].hint}</span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="mt-5">
        <OwnerPrimaryButton onClick={onPrimary}>{cta}</OwnerPrimaryButton>
      </div>
    </OwnerCard>
  );
}
