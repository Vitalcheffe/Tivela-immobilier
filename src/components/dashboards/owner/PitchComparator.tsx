'use client';

import { Link } from '@/i18n/navigation';
import { ownerCopy } from './copy';
import { formatPct, whatsappHref, type DashLocale } from './locale';
import type { OwnerPitch, PitchDecision } from './model';
import { OwnerCard, OwnerEyebrow, OwnerGhostButton, OwnerPill, OwnerPrimaryButton } from './ui';

function initialsFor(firm: string | null): string {
  if (!firm) return '—';
  const parts = firm.trim().split(/\s+/);
  return parts
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

function kindLabel(kind: OwnerPitch['kind'], locale: DashLocale): string {
  if (kind === 'agency') return locale === 'en' ? 'Agency' : locale === 'ar' ? 'وكالة' : 'Agence';
  if (kind === 'agent') return locale === 'en' ? 'Independent' : locale === 'ar' ? 'مستقل' : 'Indépendant';
  return '—';
}

export function PitchComparator({
  locale,
  pitches,
  decisions,
  onAccept,
  compact = false,
  loading = false,
  exampleNote = null
}: {
  locale: DashLocale;
  pitches: OwnerPitch[];
  decisions: Record<string, PitchDecision>;
  onAccept?: (id: string) => void;
  compact?: boolean;
  loading?: boolean;
  exampleNote?: string | null;
}) {
  const copy = ownerCopy(locale);
  const acceptedId = Object.entries(decisions).find(([, v]) => v === 'accepted')?.[0];
  const empty = !loading && pitches.length === 0;

  return (
    <OwnerCard>
      <div className="flex flex-wrap items-center gap-3">
        <OwnerEyebrow>{copy.pitchesEyebrow}</OwnerEyebrow>
        {exampleNote ? <OwnerPill tone="slate">{exampleNote}</OwnerPill> : null}
      </div>
      <h2 className="mt-2 font-display text-2xl tracking-tight text-[#111111] md:text-3xl">{copy.pitchesTitle}</h2>
      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#736E66]">{copy.pitchesLead}</p>

      {loading ? (
        <div className="mt-5 h-24 animate-pulse rounded-2xl bg-[#E5E1D8]/60" />
      ) : empty ? (
        <div className="mt-5 grid gap-4 rounded-[24px] border border-[#E5E1D8] bg-[#FAF9F6] p-6 md:grid-cols-[1.15fr_0.85fr] md:items-center">
          <div>
            <p className="font-display text-xl tracking-tight text-[#111111]">{copy.pitchesEmptyTitle}</p>
            <p className="mt-2 text-sm leading-relaxed text-[#736E66]">{copy.pitchesEmptyLead}</p>
          </div>
          <Link
            href="/vendre-express"
            className="inline-flex w-fit rounded-full bg-[#111111] px-5 py-3 text-sm font-semibold text-white"
          >
            {copy.pitchesEmptyCta}
          </Link>
        </div>
      ) : (
        <div className={`mt-5 grid gap-3 ${compact ? 'md:grid-cols-2' : 'lg:grid-cols-2'}`}>
          {pitches.map((pitch) => {
            const decision = decisions[pitch.id] ?? (acceptedId && acceptedId !== pitch.id ? 'declined' : 'pending');
            const wa = whatsappHref(
              locale === 'ar'
                ? 'مرحباً تيڤيلا، أرغب في محادثة حول عرض ورد إلى فضاء المالك.'
                : locale === 'en'
                  ? 'Hello Tivela, I would like to discuss a pitch received in my homeowner workspace.'
                  : 'Bonjour Tivela, je souhaite un échange sur un pitch reçu dans mon espace propriétaire.'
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
                      {initialsFor(pitch.firm)}
                    </span>
                    <div>
                      <h3 className="text-base font-semibold text-[#111111]">{pitch.firm ?? '—'}</h3>
                      <p className="text-xs text-[#736E66]">
                        {kindLabel(pitch.kind, locale)}
                        {pitch.city ? ` · ${pitch.city}` : ''}
                      </p>
                    </div>
                  </div>
                  {pitch.status ? <OwnerPill tone="slate">{pitch.status}</OwnerPill> : null}
                </div>

                <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <dt className="text-xs text-[#736E66]">{copy.commission}</dt>
                    <dd className="mt-0.5 font-semibold tabular-nums">
                      {pitch.commissionPct != null ? formatPct(pitch.commissionPct, locale) : '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[#736E66]">{copy.exclusivity}</dt>
                    <dd className="mt-0.5 font-semibold tabular-nums">
                      {pitch.exclusivityDays != null ? `${pitch.exclusivityDays} ${copy.days}` : '—'}
                    </dd>
                  </div>
                </dl>

                <p className="mt-3 text-sm leading-relaxed text-[#111111]">{pitch.message ?? '—'}</p>

                <div className="mt-4 flex flex-wrap gap-2">
                  {decision === 'accepted' ? (
                    <OwnerPill tone="emerald">{copy.accepted}</OwnerPill>
                  ) : decision === 'declined' ? (
                    <OwnerPill tone="slate">{copy.declined}</OwnerPill>
                  ) : onAccept ? (
                    <OwnerPrimaryButton onClick={() => onAccept(pitch.id)}>{copy.accept}</OwnerPrimaryButton>
                  ) : null}
                  <OwnerGhostButton href={wa}>{copy.whatsapp}</OwnerGhostButton>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </OwnerCard>
  );
}
