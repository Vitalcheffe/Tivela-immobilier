export function WorkspaceSkeleton({
  variant = 'dashboard'
}: {
  variant?: 'dashboard' | 'gateway' | 'admin';
}) {
  return (
    <div className="tivela-os" aria-busy="true" aria-live="polite">
      <div className="tivela-os-shell">
        <div className="tivela-os-skel-top" data-skel="top" />
        {variant === 'gateway' ? (
          <div className="tivela-os-skel-grid tivela-os-skel-gateway">
            <div className="tivela-os-skel-card" />
            <div className="tivela-os-skel-card" />
            <div className="tivela-os-skel-card" />
            <div className="tivela-os-skel-card" />
          </div>
        ) : (
          <>
            <div className="tivela-os-skel-title" data-skel="title" />
            <div className="tivela-os-skel-next" data-skel="next" />
            <div className="tivela-os-skel-bento" data-skel="bento">
              <div className="tivela-os-skel-budget" data-skel="budget" />
              <div className="tivela-os-skel-zones" data-skel="zones" />
              <div className="tivela-os-skel-donut" />
              <div className="tivela-os-skel-bars" />
              <div className="tivela-os-skel-cover" />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
