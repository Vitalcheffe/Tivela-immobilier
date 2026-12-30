import type { ReactNode } from 'react';

export function DevCard({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`tivela-os-panel ${className}`}>{children}</section>;
}

export function DevPill({
  children,
  tone = 'slate'
}: {
  children: ReactNode;
  tone?: 'slate' | 'emerald' | 'ink';
}) {
  const map = {
    slate: 'tivela-os-chip',
    emerald: 'tivela-os-chip tivela-os-chip-green',
    ink: 'tivela-os-chip'
  } as const;
  return <span className={map[tone]}>{children}</span>;
}

export function DevEyebrow({ children }: { children: ReactNode }) {
  return <p className="tivela-os-kicker">{children}</p>;
}
