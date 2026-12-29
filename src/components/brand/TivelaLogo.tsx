export function TivelaMark({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect x="1" y="1" width="30" height="30" rx="7" fill="#111111" />
      <path d="M8 9.5h16v2.2H17.2V23h-2.4V11.7H8V9.5Z" fill="#FFFFFF" />
      <path d="M8 23h16v1.6H8V23Z" fill="#FFFFFF" opacity="0.55" />
    </svg>
  );
}

export function TivelaWordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <TivelaMark />
      <svg viewBox="0 0 118 18" className="h-[15px] w-[98px]" role="img" aria-label="TIVELA">
        <text
          x="0"
          y="14.5"
          fill="currentColor"
          fontFamily="var(--font-sans), sans-serif"
          fontSize="15"
          fontWeight="700"
          letterSpacing="3.2"
        >
          TIVELA
        </text>
      </svg>
    </span>
  );
}
