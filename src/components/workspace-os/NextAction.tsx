'use client';

export function NextAction({
  title,
  cta,
  onClick,
  href
}: {
  kicker?: string;
  title: string;
  body?: string;
  cta: string;
  onClick?: () => void;
  href?: string;
}) {
  const button = href ? (
    <a href={href} className="tivela-os-btn tivela-os-btn-ink">
      {cta}
    </a>
  ) : (
    <button type="button" className="tivela-os-btn tivela-os-btn-ink" onClick={onClick}>
      {cta}
    </button>
  );

  return (
    <section className="tivela-os-panel tivela-os-next" data-skel="next">
      <h2>{title}</h2>
      {button}
    </section>
  );
}
