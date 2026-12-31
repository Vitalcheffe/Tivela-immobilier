'use client';

import { useState } from 'react';
import { Link } from '@/i18n/navigation';
import { ARGUMENT_COPY, JOURNEY_STEPS, type ArgumentLocale } from './copy';
import { ModuleFrame } from './ModuleFrame';

export function RemotePurchaseJourney({
  locale,
  compact = false
}: {
  locale: ArgumentLocale;
  compact?: boolean;
}) {
  const t = ARGUMENT_COPY[locale];
  const steps = JOURNEY_STEPS[locale];
  const [active, setActive] = useState(0);
  const current = steps[active] ?? steps[0];

  const body = (
    <div className="rounded-[32px] border border-line bg-white p-4 shadow-card md:p-8">
      <ol className="flex gap-2 overflow-x-auto pb-1 md:grid md:grid-cols-7 md:overflow-visible">
        {steps.map((step, index) => (
          <li key={step.title}>
            <button
              type="button"
              onClick={() => setActive(index)}
              className={`flex min-h-11 w-[11.5rem] shrink-0 items-center gap-2 rounded-2xl px-3 text-start text-sm font-semibold md:min-h-[7.5rem] md:w-full md:flex-col md:items-start md:justify-between md:py-3 ${
                index === active ? 'bg-ink text-white' : 'border border-line bg-[#FAF9F6] text-ink'
              }`}
            >
              <span className="tabular-nums">{String(index + 1).padStart(2, '0')}</span>
              <span className="leading-5">{step.title}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className="mt-6 flex flex-col gap-4 rounded-[24px] bg-[#FAF9F6] p-5 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-display text-2xl font-semibold">{current.title}</p>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">{t.warning}</p>
        </div>
        <Link href={current.href} className="btn-primary shrink-0">{current.action}</Link>
      </div>
    </div>
  );

  if (compact) return body;
  return (
    <ModuleFrame id="etranger" eyebrow={t.journeyEyebrow} title={t.journeyTitle} accent={t.journeyAccent}>
      {body}
    </ModuleFrame>
  );
}
