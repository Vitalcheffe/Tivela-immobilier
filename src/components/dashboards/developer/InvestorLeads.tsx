'use client';

import { developerCopy } from './copy';
import { formatMoney, whatsappHref, type DashLocale } from './locale';
import { budgetFit, leadScore, type DeveloperProgram, type InvestorLead } from './model';
import { DevCard, DevEyebrow, DevPill } from './ui';

export function InvestorLeads({
  locale,
  program,
  leads,
  loading
}: {
  locale: DashLocale;
  program: DeveloperProgram | null;
  leads: InvestorLead[];
  loading: boolean;
}) {
  const copy = developerCopy(locale);
  const rows = leads
    .map((lead) => ({
      lead,
      score: leadScore(lead, program),
      fit: budgetFit(lead, program)
    }))
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0));

  return (
    <DevCard>
      <DevEyebrow>{copy.leadsEyebrow}</DevEyebrow>
      <h2 className="tivela-os-title" style={{ fontSize: 28 }}>
        {copy.leadsTitle}
      </h2>
      <p className="tivela-os-lead">{copy.leadsLead}</p>
      <p className="tivela-os-lead">
        {copy.formula}: {copy.scoreFormula}
      </p>
      {loading ? <p className="tivela-os-lead">{copy.loadingPrograms}</p> : null}
      {!loading && rows.length === 0 ? (
        <div className="tivela-os-empty" style={{ marginTop: 16 }}>
          <p className="tivela-os-lead" style={{ marginInline: 'auto' }}>
            {copy.leadsEmpty}
          </p>
        </div>
      ) : (
        <ul style={{ listStyle: 'none', margin: '16px 0 0', padding: 0 }}>
          {rows.map(({ lead, score, fit }) => (
            <li key={lead.id} style={{ padding: '14px 0', borderBottom: '1px solid var(--os-line)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                <strong>{lead.name ?? '—'}</strong>
                <DevPill tone="emerald">
                  {copy.score} {score ?? lead.leadScore}
                </DevPill>
              </div>
              <p className="tivela-os-lead">
                {lead.budgetNative != null && lead.currency
                  ? formatMoney(lead.budgetNative, lead.currency, locale)
                  : '—'}{' '}
                · {lead.source} · {lead.phoneMasked ?? '—'}
              </p>
              <p className="tivela-os-lead">
                {copy.budgetFit}: {fit == null ? '—' : `${fit}%`} · {lead.interest ?? '—'}
              </p>
              <a
                className="tivela-os-btn tivela-os-btn-ink"
                style={{ marginTop: 8 }}
                href={whatsappHref(
                  locale === 'ar'
                    ? `مرحباً، بخصوص برنامج ${program?.name ?? ''} على تيڤيلا.`
                    : locale === 'en'
                      ? `Hello, regarding programme ${program?.name ?? ''} on Tivela.`
                      : `Bonjour, au sujet du programme ${program?.name ?? ''} sur Tivela.`
                )}
                target="_blank"
                rel="noreferrer"
              >
                WhatsApp
              </a>
            </li>
          ))}
        </ul>
      )}
    </DevCard>
  );
}
