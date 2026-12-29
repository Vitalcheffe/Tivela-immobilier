export function StatusPill({ status }: { status: string }) {
  const map: Record<string, { label: string; cls: string }> = {
    new: { label: 'Nouveau', cls: 'border-limestone/25 text-slate' },
    qualified: { label: 'Qualifié', cls: 'border-brass/40 text-brass' },
    visit: { label: 'Visite', cls: 'border-brass/60 text-brass-soft bg-brass/10' },
    closed: { label: 'Closé', cls: 'border-green-700/40 text-green-500/90' }
  };
  const s = map[status] ?? map.new;
  return <span className={`px-2.5 py-1 rounded-[2px] border text-[10.5px] uppercase tracking-[0.12em] ${s.cls}`}>{s.label}</span>;
}
