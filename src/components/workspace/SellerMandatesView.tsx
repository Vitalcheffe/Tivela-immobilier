'use client';

import { useEffect, useMemo, useState } from 'react';
import { DEMO_LISTING, loc, type PitchStatus, type WorkspacePitch } from '@/lib/workspace-demo';
import { useWorkspacePitches } from '@/lib/workspace-api';
import { tWorkspace } from './copy';
import { InitialsBadge, Money, StatusPill, SurfaceCard } from './workspace-ui';

export function SellerMandatesView({
  locale,
  mandateAccepted,
  onAcceptMandate
}: {
  locale: string;
  mandateAccepted: boolean;
  onAcceptMandate: () => void;
}) {
  const copy = tWorkspace(locale);
  const pitchesLoad = useWorkspacePitches();
  const [status, setStatus] = useState<Record<string, PitchStatus>>({});
  const listing = DEMO_LISTING;
  const pitches = pitchesLoad.data;

  useEffect(() => {
    const saved = window.localStorage.getItem('tivela-mandate-pitch');
    if (!saved) return;
    setStatus((prev) => {
      const next = { ...prev, [saved]: 'accepted' as PitchStatus };
      for (const pitch of pitches) {
        if (pitch.id !== saved) next[pitch.id] = 'declined';
      }
      return next;
    });
  }, [pitches]);

  const acceptedId = useMemo(() => Object.entries(status).find(([, v]) => v === 'accepted')?.[0], [status]);

  function setPitch(id: string, next: PitchStatus) {
    setStatus((prev) => {
      const copyStatus = { ...prev, [id]: next };
      if (next === 'accepted') {
        for (const pitch of pitches) {
          if (pitch.id !== id && copyStatus[pitch.id] !== 'declined') copyStatus[pitch.id] = 'declined';
        }
      }
      return copyStatus;
    });
    if (next === 'accepted') {
      window.localStorage.setItem('tivela-mandate-pitch', id);
      onAcceptMandate();
    }
  }

  return (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-stone-500">{copy.mandates}</p>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight text-[#0A0A0A]">{copy.listing}</h1>
      <p className="mt-2 text-sm text-stone-500">{pitchesLoad.source === 'api' ? copy.sourceApi : copy.sourceDemo}</p>

      <SurfaceCard className="mt-6 p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <StatusPill tone="amber">{listing.zone}</StatusPill>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-[#0A0A0A]">{loc(listing.title, locale)}</h2>
            <p className="mt-1 text-sm text-stone-500">
              {listing.city} · {listing.surface} m² · {listing.bedrooms} {copy.bedrooms}
            </p>
          </div>
          <div className="text-end">
            <Money amount={listing.price} currency={listing.currency} locale={locale} className="text-2xl font-semibold text-[#0A0A0A]" />
            <p className="mt-1 text-xs text-stone-500">{mandateAccepted || acceptedId ? copy.mandateLive : loc(listing.mandateStatus, locale)}</p>
          </div>
        </div>
      </SurfaceCard>

      <h2 className="mt-8 text-sm font-semibold uppercase tracking-[0.14em] text-stone-500">{copy.pitches}</h2>
      <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {pitches.map((pitch) => (
          <PitchCard
            key={pitch.id}
            pitch={pitch}
            locale={locale}
            status={status[pitch.id] ?? 'pending'}
            locked={Boolean((acceptedId && acceptedId !== pitch.id) || (mandateAccepted && status[pitch.id] !== 'accepted'))}
            onShortlist={() => setPitch(pitch.id, 'shortlisted')}
            onAccept={() => setPitch(pitch.id, 'accepted')}
            onDecline={() => setPitch(pitch.id, 'declined')}
          />
        ))}
      </div>
    </div>
  );
}

function PitchCard({
  pitch,
  locale,
  status,
  locked,
  onShortlist,
  onAccept,
  onDecline
}: {
  pitch: WorkspacePitch;
  locale: string;
  status: PitchStatus;
  locked: boolean;
  onShortlist: () => void;
  onAccept: () => void;
  onDecline: () => void;
}) {
  const copy = tWorkspace(locale);
  const tone = status === 'accepted' ? 'emerald' : status === 'shortlisted' ? 'amber' : 'slate';
  return (
    <SurfaceCard className={`flex h-full flex-col p-4 transition ${status === 'accepted' ? 'border-emerald-300' : ''} ${locked ? 'opacity-60' : ''}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <InitialsBadge initials={pitch.initials} tone={pitch.kind === 'agency' ? 'ink' : 'stone'} />
          <div>
            <p className="text-sm font-semibold text-[#0A0A0A]">{pitch.firm}</p>
            <p className="text-[11px] uppercase tracking-[0.12em] text-stone-500">{pitch.kind === 'agency' ? copy.agencyShare : copy.agentShare}</p>
          </div>
        </div>
        <StatusPill tone={pitch.verified ? 'emerald' : 'slate'}>{pitch.verified ? copy.verified : copy.unverified}</StatusPill>
      </div>

      <dl className="mt-4 space-y-2 text-sm">
        <div className="flex justify-between gap-2">
          <dt className="text-stone-500">{copy.commissionPct}</dt>
          <dd className="tabular-nums font-semibold text-[#0A0A0A]">{pitch.commissionPct.toFixed(1)}%</dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-stone-500">{copy.exclusivity}</dt>
          <dd className="tabular-nums font-medium">
            {pitch.exclusivityMonths} {copy.months}
          </dd>
        </div>
      </dl>

      <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.12em] text-stone-500">{copy.marketing}</p>
      <p className="mt-1 text-sm leading-relaxed text-stone-600">{loc(pitch.marketing, locale)}</p>
      <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-stone-500">{copy.track}</p>
      <p className="mt-1 text-sm text-stone-600">{loc(pitch.trackRecord, locale)}</p>
      <p className="mt-2 text-xs tabular-nums text-stone-500">{pitch.dealsClosed} closings</p>

      <div className="mt-auto flex flex-col gap-2 pt-4">
        {status !== 'pending' ? <StatusPill tone={tone}>{labelFor(status, copy)}</StatusPill> : null}
        <button
          type="button"
          disabled={locked || status === 'accepted'}
          onClick={onShortlist}
          className="rounded-lg border border-[#E7E5E4] px-3 py-2 text-xs font-semibold hover:border-[#0A0A0A] disabled:opacity-40"
        >
          {status === 'shortlisted' ? copy.shortlisted : copy.shortlist}
        </button>
        <button
          type="button"
          disabled={locked || status === 'accepted'}
          onClick={onAccept}
          className="rounded-lg bg-[#0A0A0A] px-3 py-2 text-xs font-semibold text-white hover:bg-black disabled:opacity-40"
        >
          {status === 'accepted' ? copy.accepted : copy.accept}
        </button>
        <button type="button" disabled={locked || status === 'accepted'} onClick={onDecline} className="text-xs text-stone-500 underline-offset-2 hover:underline disabled:opacity-40">
          {copy.decline}
        </button>
      </div>
    </SurfaceCard>
  );
}

function labelFor(status: PitchStatus, copy: ReturnType<typeof tWorkspace>) {
  if (status === 'accepted') return copy.accepted;
  if (status === 'shortlisted') return copy.shortlisted;
  if (status === 'declined') return copy.declined;
  return '';
}
