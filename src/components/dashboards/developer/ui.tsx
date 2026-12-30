import type { ReactNode } from 'react';

export function DevCard({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-[28px] border border-[#E7E3DC] bg-white p-5 shadow-[0_18px_50px_-28px_rgba(17,17,17,0.18)] md:p-6 ${className}`}>
      {children}
    </section>
  );
}

export function DevPill({
  children,
  tone = 'slate'
}: {
  children: ReactNode;
  tone?: 'slate' | 'emerald' | 'ink';
}) {
  const map = {
    slate: 'border-[#E7E3DC] bg-[#FAF9F6] text-[#736E66]',
    emerald: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    ink: 'border-[#111111] bg-[#111111] text-white'
  } as const;
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] ${map[tone]}`}>
      {children}
    </span>
  );
}

export function DevEyebrow({ children }: { children: ReactNode }) {
  return <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#736E66]">{children}</p>;
}
