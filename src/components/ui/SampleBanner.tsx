export function SampleBanner({ show, label }: { show: boolean; label: string }) {
  if (!show) return null;
  return (
    <div className="bg-amber-50 border-b border-amber-200 text-amber-950 text-xs md:text-sm px-4 py-2 text-center">
      {label}
    </div>
  );
}
