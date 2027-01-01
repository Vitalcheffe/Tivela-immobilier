export function ModuleSkeleton({ label }: { label: string }) {
  return (
    <div className="rounded-2xl border border-[#E7E1D8] bg-white p-3.5" aria-busy="true" aria-label={label}>
      <div className="advisor-skel h-2.5 w-24 rounded-full" />
      <div className="advisor-skel mt-3 h-16 rounded-xl" />
      <div className="mt-2 grid grid-cols-3 gap-1.5">
        <div className="advisor-skel h-12 rounded-xl" />
        <div className="advisor-skel h-12 rounded-xl" />
        <div className="advisor-skel h-12 rounded-xl" />
      </div>
    </div>
  );
}
