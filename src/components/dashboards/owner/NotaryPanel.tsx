'use client';

import { ownerCopy } from './copy';
import type { DashLocale } from './locale';
import { NOTARY_DOCS, type NotaryDocId } from './model';
import { OwnerCard, OwnerEyebrow, OwnerGhostButton, OwnerPill } from './ui';

export function NotaryPanel({
  locale,
  docs,
  onToggle
}: {
  locale: DashLocale;
  docs: Record<NotaryDocId, boolean>;
  onToggle: (id: NotaryDocId) => void;
}) {
  const copy = ownerCopy(locale);
  return (
    <OwnerCard>
      <OwnerEyebrow>{copy.steps.notary.title}</OwnerEyebrow>
      <h2 className="mt-2 font-display text-2xl tracking-tight text-[#111111]">{copy.notaryTitle}</h2>
      <p className="mt-2 text-sm leading-relaxed text-[#736E66]">{copy.notaryLead}</p>
      <ul className="mt-5 space-y-2">
        {NOTARY_DOCS.map((id) => (
          <li key={id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E7E3DC] bg-[#FAF9F6] px-4 py-3">
            <span className="text-sm font-medium text-[#111111]">{copy.docs[id]}</span>
            {docs[id] ? (
              <OwnerPill tone="emerald">{copy.done}</OwnerPill>
            ) : (
              <OwnerGhostButton onClick={() => onToggle(id)}>{copy.markDone}</OwnerGhostButton>
            )}
          </li>
        ))}
      </ul>
    </OwnerCard>
  );
}
