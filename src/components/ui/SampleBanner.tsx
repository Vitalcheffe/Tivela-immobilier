export function SampleBanner({ show, label }: { show: boolean; label: string }) {
  if (!show) return null;
  return (
    <div className="mx-auto mt-4 max-w-editorial px-4">
      <p className="rounded-full bg-peach/80 px-4 py-2 text-center text-xs font-medium text-orange-900">
        {label}
      </p>
    </div>
  );
}
