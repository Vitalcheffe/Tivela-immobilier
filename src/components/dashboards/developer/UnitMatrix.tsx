'use client';

import { useState } from 'react';
import { developerCopy } from './copy';
import { formatMoney, type DashLocale } from './locale';
import {
  convertAmount,
  goldenVisaEntry,
  paymentBreakdown,
  programKpis,
  type DeveloperProgram,
  type DisplayCurrency,
  type PaymentPlanId
} from './model';
import { DevCard, DevEyebrow, DevPill } from './ui';

const PLANS: PaymentPlanId[] = ['60/40', '80/20', 'post'];

export function UnitMatrix({
  locale,
  program,
  currency
}: {
  locale: DashLocale;
  program: DeveloperProgram | null;
  currency: DisplayCurrency;
}) {
  const copy = developerCopy(locale);
  const [plan, setPlan] = useState<PaymentPlanId>('60/40');

  if (!program) {
    return (
      <DevCard>
        <DevEyebrow>{copy.matrixEyebrow}</DevEyebrow>
        <h2 className="tivela-os-title" style={{ fontSize: 28 }}>
          {copy.emptyPrograms}
        </h2>
      </DevCard>
    );
  }

  const kpis = programKpis(program);
  const price =
    program.priceFrom != null && program.currency ? convertAmount(program.priceFrom, program.currency, currency) : null;
  const breakdown = price != null ? paymentBreakdown(price, plan) : null;
  const visa = goldenVisaEntry(program);

  return (
    <DevCard>
      <DevEyebrow>{copy.matrixEyebrow}</DevEyebrow>
      <h2 className="tivela-os-title" style={{ fontSize: 28 }}>
        {copy.matrixTitle}
      </h2>
      <p className="tivela-os-lead">{copy.matrixSummary}</p>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14 }}>
        <DevPill tone="emerald">
          {copy.available}: {kpis.available}
        </DevPill>
        <DevPill>
          {copy.sold}: {kpis.sold}
        </DevPill>
        <DevPill>
          {copy.priceFromLabel}: {price == null ? copy.priceMissing : formatMoney(price, currency, locale)}
        </DevPill>
        {visa != null ? <DevPill tone={visa ? 'emerald' : 'slate'}>{visa ? copy.goldenYes : copy.goldenNo}</DevPill> : null}
      </div>
      <div style={{ display: 'flex', gap: 8, marginTop: 16, flexWrap: 'wrap' }}>
        {PLANS.map((id) => (
          <button
            key={id}
            type="button"
            className={`tivela-os-btn ${plan === id ? 'tivela-os-btn-ink' : 'tivela-os-btn-ghost'}`}
            onClick={() => setPlan(id)}
          >
            {id === '60/40' ? copy.plan6040 : id === '80/20' ? copy.plan8020 : copy.planPost}
          </button>
        ))}
      </div>
      {breakdown ? (
        <dl style={{ marginTop: 16, display: 'grid', gap: 8 }}>
          <Row label={copy.booking} value={`${breakdown.bookingPct}% · ${formatMoney(breakdown.booking, currency, locale)}`} />
          <Row label={copy.construction} value={`${breakdown.constructionPct}% · ${formatMoney(breakdown.construction, currency, locale)}`} />
          <Row label={copy.handover} value={`${breakdown.handoverPct}% · ${formatMoney(breakdown.handover, currency, locale)}`} />
          {breakdown.afterPct > 0 ? (
            <Row label={copy.after} value={`${breakdown.afterPct}% · ${formatMoney(breakdown.after, currency, locale)}`} />
          ) : null}
        </dl>
      ) : (
        <p className="tivela-os-lead">{copy.priceMissing}</p>
      )}
    </DevCard>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, borderBottom: '1px solid var(--os-line)', paddingBottom: 8 }}>
      <dt style={{ color: 'var(--os-muted)' }}>{label}</dt>
      <dd style={{ margin: 0, fontWeight: 700 }}>{value}</dd>
    </div>
  );
}
