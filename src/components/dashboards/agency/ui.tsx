'use client';

import type { ReactNode } from 'react';
import '@/components/workspace-os/workspace-os.css';

export function DeskShell({ children, preview = false }: { children: ReactNode; preview?: boolean }) {
  return <div className={`${preview ? '' : 'min-h-screen'} tivela-os`}>{children}</div>;
}

export function Panel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`tivela-os-panel ${className}`}>{children}</section>;
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="tivela-os-kicker">{children}</p>;
}

export function Pill({
  children,
  tone = 'stone'
}: {
  children: ReactNode;
  tone?: 'stone' | 'emerald' | 'slate' | 'ink';
}) {
  const map = {
    stone: 'tivela-os-chip',
    emerald: 'tivela-os-chip tivela-os-chip-green',
    slate: 'tivela-os-chip',
    ink: 'tivela-os-chip'
  } as const;
  return <span className={map[tone]}>{children}</span>;
}

export function CurrencyToggle({
  value,
  onChange
}: {
  value: 'MAD' | 'AED' | 'EUR';
  onChange: (next: 'MAD' | 'AED' | 'EUR') => void;
}) {
  return (
    <div className="tivela-os-period">
      {(['MAD', 'AED', 'EUR'] as const).map((code) => (
        <button key={code} type="button" onClick={() => onChange(code)} className={value === code ? 'is-active' : ''}>
          {code}
        </button>
      ))}
    </div>
  );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold" style={{ color: 'var(--os-muted)' }}>
        {label}
      </span>
      {children}
    </label>
  );
}

export const inputClass = 'tivela-os-input';
