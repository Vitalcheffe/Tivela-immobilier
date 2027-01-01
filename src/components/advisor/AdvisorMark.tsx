'use client';

export type AdvisorPresence = 'idle' | 'thinking' | 'streaming' | 'speaking';

export function AdvisorMark({
  state = 'idle',
  size = 28,
  tone = 'ink'
}: {
  state?: AdvisorPresence;
  size?: number;
  tone?: 'ink' | 'ivory';
}) {
  const stroke = tone === 'ivory' ? '#FAF9F6' : '#111111';
  return (
    <span
      className={`advisor-mark advisor-mark-${state}`}
      style={{ width: size, height: size }}
      aria-hidden
    >
      <svg viewBox="0 0 80 80" width={size} height={size} fill="none">
        <circle className="advisor-mark-ring" cx="40" cy="40" r="34" stroke={stroke} strokeWidth="1.2" />
        <path d="M16 50 H64" stroke={stroke} strokeWidth="1.4" />
        <path d="M20 50 L32 28 L40 36" stroke={stroke} strokeWidth="1.4" />
        <path d="M40 36 L48 24 L60 50" stroke={stroke} strokeWidth="1.4" />
        <path d="M40 36 V62" stroke={stroke} strokeWidth="1.4" />
        <path d="M32 62 H48" stroke={stroke} strokeWidth="1.4" />
      </svg>
    </span>
  );
}
