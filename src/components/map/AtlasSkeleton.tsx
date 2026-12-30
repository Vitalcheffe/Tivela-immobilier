'use client';

export function AtlasSkeleton({
  variant = 'map'
}: {
  variant?: 'map' | 'card' | 'rail' | 'panel';
}) {
  const reduce = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pulse = reduce ? '' : 'animate-pulse';

  if (variant === 'card') {
    return (
      <div className={`tivela-atlas-photo-card shrink-0 overflow-hidden ${pulse}`} aria-hidden>
        <div className="h-[118px] w-full bg-[#e4e9f0]" />
        <div className="space-y-2 p-3">
          <div className="h-4 w-28 rounded-full bg-[#e4e9f0]" />
          <div className="h-4 w-20 rounded-full bg-[#dce3ee]" />
        </div>
      </div>
    );
  }

  if (variant === 'rail') {
    return (
      <div className={`tivela-atlas-glass h-[420px] w-[248px] rounded-[24px] p-3 ${pulse}`} aria-hidden>
        <div className="h-10 rounded-full bg-white/70" />
        <div className="mt-3 grid grid-cols-3 gap-1.5">
          <div className="h-16 rounded-[18px] bg-white/70" />
          <div className="h-16 rounded-[18px] bg-white/70" />
          <div className="h-16 rounded-[18px] bg-white/70" />
        </div>
        <div className="mt-3 h-10 rounded-full bg-white/60" />
        <div className="mt-3 h-11 rounded-xl bg-white/60" />
      </div>
    );
  }

  if (variant === 'panel') {
    return (
      <div className={`tivela-atlas-glass h-[220px] w-[260px] rounded-[22px] p-3 ${pulse}`} aria-hidden>
        <div className="h-4 w-24 rounded-full bg-white/70" />
        <div className="mt-3 h-6 w-32 rounded-full bg-white/70" />
        <div className="mt-4 h-4 w-40 rounded-full bg-white/60" />
      </div>
    );
  }

  return (
    <div
      className={`relative h-full min-h-[420px] w-full overflow-hidden bg-[#eef1f5] ${pulse}`}
      aria-busy="true"
      aria-live="polite"
    >
      <div className="absolute start-3 top-3 h-10 w-56 rounded-full bg-white/70" />
      <div className="absolute end-3 top-3 h-10 w-64 rounded-full bg-white/70" />
      <div className="absolute start-3 top-[4.25rem] hidden md:block">
        <AtlasSkeleton variant="rail" />
      </div>
      <div className="absolute inset-x-3 bottom-3 flex gap-3 overflow-hidden">
        <AtlasSkeleton variant="card" />
        <AtlasSkeleton variant="card" />
        <AtlasSkeleton variant="card" />
      </div>
    </div>
  );
}
