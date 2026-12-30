import type { ReactNode } from 'react';

export function OwnerCard({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-[28px] border border-[#E7E3DC] bg-white p-5 shadow-[0_18px_50px_-28px_rgba(17,17,17,0.18)] md:p-6 ${className}`}>
      {children}
    </section>
  );
}

export function OwnerPill({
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

export function OwnerEyebrow({ children }: { children: ReactNode }) {
  return <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#736E66]">{children}</p>;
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
  const cls =
    'inline-flex items-center justify-center rounded-full bg-[#111111] px-5 py-3 text-sm font-semibold text-white transition hover:bg-black';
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
  const cls =
    'inline-flex items-center justify-center rounded-full border border-[#E7E3DC] bg-white px-5 py-3 text-sm font-semibold text-[#111111] transition hover:border-[#111111]';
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
