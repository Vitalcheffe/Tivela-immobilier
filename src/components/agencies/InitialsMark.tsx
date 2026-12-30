export function InitialsMark({
  initials,
  size = 'md',
  tone = 'ink'
}: {
  initials: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  tone?: 'ink' | 'gold';
}) {
  const dim =
    size === 'xl' ? 'h-20 w-20 text-2xl' : size === 'lg' ? 'h-14 w-14 text-lg' : size === 'sm' ? 'h-9 w-9 text-[11px]' : 'h-11 w-11 text-sm';
  const colors = tone === 'gold' ? 'border border-[#E4D7C3] bg-[#F6F1E8] text-gold' : 'bg-ink text-white';
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold tracking-[0.12em] ${dim} ${colors}`}
      aria-hidden="true"
    >
      {initials}
    </span>
  );
}
