export function SourcePill({ source, dated }: { source?: string | null; dated?: string | null }) {
  if (!source) return null;
  return (
    <p className="mt-2 inline-flex max-w-full items-center rounded-full border border-[#E7E3DC] bg-[#FAF9F6] px-2.5 py-1 text-[10px] leading-snug text-[#5C5852]">
      <span className="truncate">{source}{dated ? ` · ${dated}` : ''}</span>
    </p>
  );
}
