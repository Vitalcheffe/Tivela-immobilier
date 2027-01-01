'use client';

export function SourcePill({
  label,
  detail
}: {
  label: string;
  detail: string;
}) {
  return (
    <details className="mt-3">
      <summary className="inline-flex min-h-11 cursor-pointer list-none items-center rounded-full border border-[#E7E3DC] bg-white px-3 text-xs font-semibold text-ink">
        {label}
      </summary>
      <p className="mt-2 max-w-prose text-xs leading-5 text-muted">{detail}</p>
    </details>
  );
}
