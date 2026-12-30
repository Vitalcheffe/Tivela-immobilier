'use client';

import { ownerCopy } from './copy';
import { formatMoney, formatPct, whatsappHref, type DashLocale } from './locale';
import { localizePitchFirm, type OwnerPitch, type PitchDecision } from './model';
import { OwnerCard, OwnerEyebrow, OwnerGhostButton, OwnerPill, OwnerPrimaryButton } from './ui';

export function PitchComparator({
  locale,
  pitches,
  decisions,
  onAccept,
  source,
  compact = false
}: {
  locale: DashLocale;
  pitches: OwnerPitch[];
  decisions: Record<string, PitchDecision>;
  onAccept: (id: string) => void;
  source?: 'demo' | 'api';
  compact?: boolean;
}) {
  const copy = ownerCopy(locale);
  const visible = compact ? pitches.slice(0, 2) : pitches;
  const acceptedId = Object.entries(decisions).find(([, v]) => v === 'accepted')?.[0];

  return (
    <OwnerCard>
      <OwnerEyebrow>{copy.pitchesEyebrow}</OwnerEyebrow>
      <h2 className="mt-2 font-display text-2xl tracking-tight text-[#111111] md:text-3xl">{copy.pitchesTitle}</h2>
      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#736E66]">{copy.pitchesLead}</p>
      {source ? <p className="mt-2 text-xs text-[#736E66]">{source === 'api' ? copy.sourceApi : copy.sourceDemo}</p> : null}

      <div className={`mt-5 grid gap-3 ${compact ? 'md:grid-cols-2' : 'lg:grid-cols-2'}`}>
        {visible.map((pitch) => {
          const decision = decisions[pitch.id] ?? (acceptedId && acceptedId !== pitch.id ? 'declined' : 'pending');
          const firm = localizePitchFirm(pitch, locale);
          const wa = whatsappHref(
            locale === 'ar'
              ? `مرحباً تيڤيلا، أرغب في محادثة حول تفويض ${firm} لعقار بوسكورة.`
              : locale === 'en'
                ? `Hello Tivela, I would like a conversation about the ${firm} mandate for the Bouskoura villa.`
                : `Bonjour Tivela, je souhaite un échange sur le mandat ${firm} pour la villa de Bouskoura.`
          );
          return (
            <article
              key={pitch.id}
              className={`rounded-[24px] border p-4 ${
                decision === 'accepted' ? 'border-emerald-300 bg-emerald-50/40' : 'border-[#E7E3DC] bg-[#FAF9F6]'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#111111] text-xs font-semibold text-white">
                    {pitch.initials}
                  </span>
                  <div>
                    <h3 className="text-base font-semibold text-[#111111]">{firm}</h3>
                    <p className="text-xs text-[#736E66]">
                      {pitch.city} · {pitch.kind === 'agency' ? (locale === 'en' ? 'Agency' : locale === 'ar' ? 'وكالة' : 'Agence') : locale === 'en' ? 'Independent' : locale === 'ar' ? 'مستقل' : 'Indépendant'}
                    </p>
                  </div>
                </div>
                <OwnerPill tone={pitch.verified ? 'emerald' : 'slate'}>{pitch.verified ? copy.verified : copy.unverified}</OwnerPill>
              </div>

              <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <dt className="text-xs text-[#736E66]">{copy.commission}</dt>
                  <dd className="mt-0.5 font-semibold tabular-nums">{formatPct(pitch.commissionPct, locale)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#736E66]">{copy.exclusivity}</dt>
                  <dd className="mt-0.5 font-semibold tabular-nums">
                    {pitch.exclusivityMonths} {copy.months}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-[#736E66]">{copy.budget}</dt>
                  <dd className="mt-0.5 font-semibold tabular-nums">{formatMoney(pitch.marketingBudget, pitch.marketingCurrency, locale)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#736E66]">{copy.timeToSell}</dt>
                  <dd className="mt-0.5 font-semibold tabular-nums">
                    {pitch.timeToSellDays} {copy.days}
                  </dd>
                </div>
              </dl>

              <p className="mt-3 text-sm leading-relaxed text-[#111111]">{pitch.plan[locale]}</p>
              <p className="mt-2 text-xs text-[#736E66]">{pitch.track[locale]}</p>

              <div className="mt-3 flex flex-wrap gap-1.5">
                <OwnerPill tone="slate">
                  {copy.reels} · {pitch.reels}
                </OwnerPill>
                {pitch.metaAds ? <OwnerPill tone="emerald">{copy.meta}</OwnerPill> : null}
                <OwnerPill tone="slate">
                  {copy.portals} · {pitch.portals.join(' · ')}
                </OwnerPill>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {decision === 'accepted' ? (
                  <OwnerPill tone="emerald">{copy.accepted}</OwnerPill>
                ) : decision === 'declined' ? (
                  <OwnerPill tone="slate">{copy.declined}</OwnerPill>
                ) : (
                  <OwnerPrimaryButton onClick={() => onAccept(pitch.id)}>{copy.accept}</OwnerPrimaryButton>
                )}
                <OwnerGhostButton href={wa}>{copy.whatsapp}</OwnerGhostButton>
              </div>
            </article>
          );
        })}
      </div>
    </OwnerCard>
  );
}
