'use client';

import type { ReactNode } from 'react';
import { WorkspaceAppChrome } from '@/components/layout/WorkspaceAppChrome';

export function DeskShell({ children, preview = false }: { children: ReactNode; preview?: boolean }) {
  if (preview) return <div className="bg-[#FAF9F6] text-[#111111]">{children}</div>;
  return <WorkspaceAppChrome>{children}</WorkspaceAppChrome>;
}

export function Panel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-[28px] border border-[#E7E3DC] bg-white p-5 shadow-[0_18px_50px_-28px_rgba(17,17,17,0.16)] md:p-6 ${className}`}>
      {children}
    </section>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#736E66]">{children}</p>;
}

export function Pill({
  children,
  tone = 'stone'
}: {
  children: ReactNode;
  tone?: 'stone' | 'emerald' | 'slate' | 'ink';
}) {
  const map = {
    stone: 'bg-[#E7E3DC] text-[#111111]',
    emerald: 'bg-[#E4EFE8] text-[#1F4D38]',
    slate: 'bg-[#E8EEF2] text-[#334155]',
    ink: 'bg-[#111111] text-white'
  } as const;
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ${map[tone]}`}>{children}</span>;
}

export function CurrencyToggle({
  value,
  onChange
}: {
  value: 'MAD' | 'AED' | 'EUR';
  onChange: (next: 'MAD' | 'AED' | 'EUR') => void;
}) {
  return (
    <div className="inline-flex rounded-full border border-[#E7E3DC] bg-[#FAF9F6] p-1">
      {(['MAD', 'AED', 'EUR'] as const).map((code) => (
        <button
          key={code}
          type="button"
          onClick={() => onChange(code)}
          className={`inline-flex min-h-11 items-center rounded-full px-3 text-xs font-semibold ${value === code ? 'bg-[#111111] text-white' : 'text-[#736E66]'}`}
        >
          {code}
        </button>
      ))}
    </div>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold text-[#736E66]">{label}</span>
      {children}
    </label>
  );
}

export const inputClass =
  'w-full min-h-11 rounded-2xl border border-[#E7E3DC] bg-white px-4 py-3 text-base text-[#111111] outline-none focus:border-[#111111] md:text-sm';
