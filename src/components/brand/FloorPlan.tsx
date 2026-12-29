export function FloorPlan({ variant = 0, label }: { variant?: number; label: string }) {
  const shift = (variant % 3) * 8;
  return (
    <svg viewBox="0 0 320 220" className="h-full w-full bg-white" role="img" aria-label={label}>
      <rect x="18" y="16" width="284" height="188" fill="#fff" stroke="#111" strokeWidth="1.4" />
      <path d={`M18 ${78 + shift}h118v126`} fill="none" stroke="#111" strokeWidth="1.2" />
      <path d={`M136 16v${62 + shift}h166`} fill="none" stroke="#111" strokeWidth="1.2" />
      <path d="M210 78v126" fill="none" stroke="#111" strokeWidth="1.2" />
      <path d="M136 148h74" fill="none" stroke="#111" strokeWidth="1.2" />
      <rect x="42" y="36" width="54" height="28" fill="none" stroke="#111" strokeWidth="1" />
      <rect x="168" y="36" width="70" height="28" fill="none" stroke="#111" strokeWidth="1" />
      <rect x="232" y="108" width="48" height="36" fill="none" stroke="#111" strokeWidth="1" />
      <rect x="48" y="112" width="62" height="58" fill="none" stroke="#111" strokeWidth="1" />
      <circle cx="168" cy="176" r="10" fill="none" stroke="#111" strokeWidth="1" />
      <path d="M286 96h16v28h-16" fill="none" stroke="#111" strokeWidth="1.2" />
      <text x="28" y="206" fontSize="9" fill="#6B6B6B">{label}</text>
    </svg>
  );
}
