import type { ReactNode } from 'react';
import '@/components/workspace-os/workspace-os.css';

export function OwnerCard({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <section className={`tivela-os-panel ${className}`}>{children}</section>;
}

export function OwnerPill({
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

export function OwnerEyebrow({ children }: { children: ReactNode }) {
  return <p className="tivela-os-kicker">{children}</p>;
}

export function OwnerPrimaryButton({
  children,
  onClick,
  href,
  type = 'button'
}: {
  children: ReactNode;
  onClick?: () => void;
  href?: string;
  type?: 'button' | 'submit';
}) {
  const cls = 'tivela-os-btn tivela-os-btn-ink';
  if (href) {
    return (
      <a href={href} className={cls}>
        {children}
      </a>
    );
  }
  return (
    <button type={type} onClick={onClick} className={cls}>
      {children}
    </button>
  );
}

export function OwnerGhostButton({
  children,
  onClick,
  href
}: {
  children: ReactNode;
  onClick?: () => void;
  href?: string;
}) {
  const cls = 'tivela-os-btn tivela-os-btn-ghost';
  if (href) {
    return (
      <a href={href} className={cls}>
        {children}
      </a>
    );
  }
  return (
    <button type="button" onClick={onClick} className={cls}>
      {children}
    </button>
  );
}
