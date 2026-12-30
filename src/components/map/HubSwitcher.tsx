'use client';

import { motion } from 'framer-motion';
import { EDITORIAL_EASE } from '@/components/motion/ease';
import type { CarteCopy } from './copy';
import { hubLabel } from './copy';
import type { HubId } from './zones';

const HUBS: HubId[] = ['MA', 'AE', 'compare'];

export function HubSwitcher({
  hub,
  copy,
  onChange
}: {
  hub: HubId;
  copy: CarteCopy;
  onChange: (hub: HubId) => void;
}) {
  return (
    <div
      className="flex w-full max-w-full flex-col gap-1 rounded-[28px] border border-[#E7E3DC] bg-white p-1.5 sm:inline-flex sm:w-auto sm:flex-row sm:flex-nowrap sm:items-center sm:rounded-full"
      role="tablist"
      aria-label={copy.explorerTitle}
    >
      {HUBS.map((id) => {
        const active = hub === id;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(id)}
            className={`relative rounded-full px-3.5 py-2 text-[12px] font-semibold transition-colors sm:px-4 sm:text-[13px] ${
              active ? 'text-[#FAF9F6]' : 'text-[#5C5852] hover:text-[#111111]'
            }`}
          >
            {active ? (
              <motion.span
                layoutId="hub-pill"
                className="absolute inset-0 rounded-full bg-[#111111]"
                transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
              />
            ) : null}
            <span className="relative z-10 whitespace-nowrap">{hubLabel(copy, id)}</span>
          </button>
        );
      })}
    </div>
  );
}
