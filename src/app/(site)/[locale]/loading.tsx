export default function Loading() {
  return (
    <div className="mx-auto max-w-[1180px] px-4 py-16 md:px-8">
      <div className="h-8 w-40 animate-pulse rounded-full bg-[#E7E3DC]" />
      <div className="mt-6 h-16 w-2/3 animate-pulse rounded-[24px] bg-white" />
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <div className="h-40 animate-pulse rounded-[28px] bg-white" />
        <div className="h-40 animate-pulse rounded-[28px] bg-white" />
        <div className="h-40 animate-pulse rounded-[28px] bg-white" />
      </div>
    </div>
  );
}
