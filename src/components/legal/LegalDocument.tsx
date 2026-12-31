export function LegalDocument({
  eyebrow,
  title,
  sections
}: {
  eyebrow: string;
  title: string;
  sections: { heading: string; body: string }[];
}) {
  return (
    <article className="mx-auto max-w-[760px] px-4 py-12 md:px-8">
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5C5852]">{eyebrow}</p>
      <h1 className="mt-3 font-display text-[clamp(1.8rem,5vw,3rem)] font-semibold tracking-tight">{title}</h1>
      <div className="mt-8 space-y-8">
        {sections.map((section) => (
          <section key={section.heading}>
            <h2 className="text-lg font-semibold">{section.heading}</h2>
            <p className="mt-2 text-sm leading-7 text-[#5C5852]">{section.body}</p>
          </section>
        ))}
      </div>
    </article>
  );
}
