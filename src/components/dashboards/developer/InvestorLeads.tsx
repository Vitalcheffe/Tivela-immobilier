'use client';

import { developerCopy } from './copy';
import { formatMoney, whatsappHref, type DashLocale } from './locale';
import { INVESTOR_LEADS, budgetFit, intentScore, leadScore, type DeveloperProgram, type OffPlanUnit } from './model';
import { DevCard, DevEyebrow, DevPill } from './ui';

export function InvestorLeads({
  locale,
  program,
  units
}: {
  locale: DashLocale;
  program: DeveloperProgram;
  units: OffPlanUnit[];
}) {
  const copy = developerCopy(locale);
  const rows = INVESTOR_LEADS.filter((lead) => lead.programId === program.id || lead.currency === program.currency)
    .map((lead) => ({
      lead,
      score: leadScore(lead, program, units),
      fit: budgetFit(lead, program, units),
      intent: intentScore(lead.intent)
    }))
    .sort((a, b) => b.score - a.score);

  return (
    <DevCard>
      <DevEyebrow>{copy.leadsEyebrow}</DevEyebrow>
      <h2 className="mt-2 font-display text-2xl tracking-tight md:text-3xl">{copy.leadsTitle}</h2>
      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#736E66]">{copy.leadsLead}</p>
      <p className="mt-2 text-xs text-[#736E66]">
        {copy.formula}: {copy.scoreFormula}
      </p>

      {rows.length === 0 ? (
        <p className="mt-5 rounded-2xl border border-dashed border-[#D8D3C8] bg-[#FAF9F6] px-4 py-5 text-sm leading-relaxed text-[#736E66]">
          {copy.leadsEmpty}
        </p>
      ) : null}

      <ul className="mt-5 divide-y divide-[#E7E3DC]">
        {rows.map(({ lead, score, fit, intent }) => {
          const wa = whatsappHref(
            locale === 'ar'
              ? `مرحباً ${lead.name}، بخصوص برنامج ${program.name.ar} على تيڤيلا.`
              : locale === 'en'
                ? `Hello ${lead.name}, following up on ${program.name.en} with Tivela.`
                : `Bonjour ${lead.name}, suite à votre intérêt pour ${program.name.fr} sur Tivela.`
          );
          return (
            <li key={lead.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#111111] text-[11px] font-semibold text-white">
                  {lead.initials}
                </span>
                <div>
                  <p className="text-sm font-semibold">
                    {lead.name} · {lead.city}
                  </p>
                  <p className="text-xs text-[#736E66]">
                    {formatMoney(lead.budgetNative, lead.currency, locale)} · {lead.phoneMasked}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <DevPill tone="slate">{lead.source === 'brochure' ? copy.sourceBrochure : copy.sourceSim}</DevPill>
                <DevPill tone={lead.intent === 'golden' || lead.intent === 'mre' ? 'emerald' : 'slate'}>
                  {copy.intent} {intent}
                </DevPill>
                <DevPill tone="slate">
                  {copy.budgetFit} {fit}
                </DevPill>
                <DevPill tone="ink">
                  {copy.score} {score}
                </DevPill>
                <a href={wa} className="rounded-full border border-[#E7E3DC] bg-white px-3 py-1.5 text-xs font-semibold">
                  {copy.whatsapp}
                </a>
              </div>
            </li>
          );
        })}
      </ul>
    </DevCard>
  );
}
