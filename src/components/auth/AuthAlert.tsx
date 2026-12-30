'use client';

export function AuthAlert({
  tone,
  children
}: {
  tone: 'error' | 'success' | 'info';
  children: React.ReactNode;
}) {
  const styles =
    tone === 'error'
      ? 'border-red-200 bg-red-50 text-red-800'
      : tone === 'success'
        ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
        : 'border-cobalt/15 bg-cobalt-soft text-ink';

  return (
    <p role={tone === 'error' ? 'alert' : 'status'} className={`rounded-2xl border px-4 py-3 text-sm leading-6 ${styles}`}>
      {children}
    </p>
  );
}
