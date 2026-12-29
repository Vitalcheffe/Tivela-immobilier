'use client';

import type { DealCurrency, DealUrgency } from '@/lib/workspace-demo';

export function formatWorkspaceMoney(amount: number, currency: DealCurrency | 'EUR', locale: string): string {
  const tag = locale === 'ar' ? 'ar-MA-u-nu-latn' : locale === 'en' ? 'en-GB' : 'fr-MA';
  const formatted = new Intl.NumberFormat(tag, { maximumFractionDigits: 0 }).format(amount);
  return `${formatted} ${currency}`;
}

export function formatDay(iso: string, locale: string): string {
  const tag = locale === 'ar' ? 'ar-MA-u-nu-latn' : locale === 'en' ? 'en-GB' : 'fr-MA';
  return new Intl.DateTimeFormat(tag, { day: '2-digit', month: 'short' }).format(new Date(`${iso}T00:00:00`));
}

export function InitialsBadge({
  initials,
  size = 'md',
  tone = 'ink'
}: {
  initials: string;
  size?: 'sm' | 'md' | 'lg';
  tone?: 'ink' | 'stone' | 'emerald';
}) {
  const dim = size === 'sm' ? 'h-7 w-7 text-[10px]' : size === 'lg' ? 'h-11 w-11 text-sm' : 'h-8 w-8 text-[11px]';
  const colors =
    tone === 'emerald'
      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
      : tone === 'stone'
        ? 'bg-[#F4F3EF] text-[#0A0A0A] border-[#E7E5E4]'
        : 'bg-[#0A0A0A] text-white border-[#0A0A0A]';
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full border font-semibold tracking-wide ${dim} ${colors}`}
      aria-hidden="true"
    >
      {initials}
    </span>
  );
}

export function Money({
  amount,
  currency,
  locale,
  className = ''
}: {
  amount: number;
  currency: DealCurrency | 'EUR';
  locale: string;
  className?: string;
}) {
  return <span className={`tabular-nums tracking-tight ${className}`}>{formatWorkspaceMoney(amount, currency, locale)}</span>;
}

export function StatusPill({
  children,
  tone = 'slate'
}: {
  children: React.ReactNode;
  tone?: 'slate' | 'emerald' | 'amber' | 'ink';
}) {
  const map = {
    slate: 'bg-slate-100 text-slate-700 border-slate-200',
    emerald: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    amber: 'bg-amber-50 text-amber-800 border-amber-200',
    ink: 'bg-[#0A0A0A] text-white border-[#0A0A0A]'
  } as const;
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] ${map[tone]}`}>
      {children}
    </span>
  );
}

export function urgencyTone(urgency: DealUrgency): 'slate' | 'emerald' | 'amber' {
  if (urgency === 'high') return 'amber';
  if (urgency === 'medium') return 'slate';
  return 'emerald';
}

export function SurfaceCard({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-[#E7E5E4] bg-white ${className}`}>{children}</div>;
}
