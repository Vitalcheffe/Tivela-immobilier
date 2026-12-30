const pulse = 'animate-pulse motion-reduce:animate-none bg-white/80';

export function Bone({ className }: { className: string }) {
  return <div className={`${pulse} ${className}`} />;
}

export function PageHeaderSkeleton() {
  return (
    <div className="mx-auto max-w-[1180px] px-4 pt-4 md:px-8" aria-busy="true" aria-live="polite">
      <div className="rounded-[32px] bg-[linear-gradient(160deg,#dbeafe_0%,#f3e8ff_55%,#fce7f3_100%)] px-6 py-12 md:px-10">
        <Bone className="h-12 w-2/3 rounded-2xl md:h-14" />
      </div>
    </div>
  );
}

export function CardGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="mx-auto grid max-w-[1180px] gap-4 px-4 py-10 sm:grid-cols-2 lg:grid-cols-3 md:px-8" aria-busy="true">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="overflow-hidden rounded-[24px] bg-white shadow-card">
          <Bone className="aspect-[4/3] w-full rounded-none" />
          <div className="space-y-3 p-5">
            <Bone className="h-5 w-3/4 rounded-full" />
            <Bone className="h-4 w-1/2 rounded-full" />
            <Bone className="h-8 w-1/3 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ZoneGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="mx-auto grid max-w-[1180px] gap-4 px-4 py-10 sm:grid-cols-2 lg:grid-cols-3 md:px-8" aria-busy="true">
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="rounded-[24px] bg-white p-5 shadow-card">
          <Bone className="h-3 w-20 rounded-full" />
          <Bone className="mt-3 h-6 w-2/3 rounded-full" />
          <div className="mt-4 flex justify-between">
            <Bone className="h-4 w-24 rounded-full" />
            <Bone className="h-4 w-12 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function HomeSkeleton() {
  return (
    <div aria-busy="true" aria-live="polite">
      <div className="relative min-h-[100svh] bg-[#7eb6ea]">
        <div className="mx-auto flex min-h-[100svh] max-w-[1180px] flex-col items-center px-4 pb-28 pt-28">
          <Bone className="h-14 w-4/5 max-w-xl rounded-2xl md:h-16" />
          <Bone className="mt-3 h-14 w-2/3 max-w-md rounded-2xl md:h-16" />
          <Bone className="mt-6 h-12 w-40 rounded-full" />
          <Bone className="mt-6 h-14 w-full max-w-xl rounded-full" />
        </div>
      </div>
      <div className="mx-auto grid max-w-[1180px] gap-3 px-4 py-6 md:grid-cols-5 md:px-8">
        {Array.from({ length: 5 }).map((_, index) => (
          <Bone key={index} className="h-14 rounded-[24px]" />
        ))}
      </div>
      <ZoneGridSkeleton count={4} />
    </div>
  );
}

export function CollectionSkeleton() {
  return (
    <div aria-busy="true" aria-live="polite">
      <div className="mx-auto max-w-[1240px] px-4 py-10 md:px-8 md:py-14">
        <Bone className="h-12 w-2/3 rounded-2xl md:h-14" />
        <Bone className="mt-8 h-28 w-full rounded-[28px]" />
      </div>
      <CardGridSkeleton />
    </div>
  );
}

export function MatchSkeleton() {
  return (
    <div className="mx-auto max-w-[980px] px-4 py-10 md:px-8" aria-busy="true">
      <Bone className="h-12 w-3/4 rounded-2xl md:h-14" />
      <div className="mt-8 rounded-[28px] bg-white p-6 shadow-lift">
        <Bone className="h-4 w-24 rounded-full" />
        <div className="mt-4 grid gap-2">
          <Bone className="h-12 rounded-2xl" />
          <Bone className="h-12 rounded-2xl" />
          <Bone className="h-12 rounded-2xl" />
        </div>
        <Bone className="mt-6 h-12 w-36 rounded-full" />
      </div>
    </div>
  );
}

export function AuthSkeleton() {
  return (
    <div className="grid min-h-dvh md:grid-cols-2" aria-busy="true">
      <Bone className="hidden min-h-dvh rounded-none md:block" />
      <div className="flex items-center px-6 py-16">
        <div className="w-full max-w-md space-y-4">
          <Bone className="h-12 w-3/4 rounded-2xl" />
          <Bone className="h-12 w-full rounded-2xl" />
          <Bone className="h-12 w-full rounded-2xl" />
          <Bone className="h-12 w-full rounded-full" />
        </div>
      </div>
    </div>
  );
}
