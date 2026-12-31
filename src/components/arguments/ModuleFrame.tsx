import { Reveal } from '@/components/motion/Reveal';

export function ModuleFrame({
  id,
  eyebrow,
  title,
  accent,
  lead,
  children
}: {
  id: string;
  eyebrow: string;
  title: string;
  accent: string;
  lead: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-28 px-4 py-10 md:px-8 md:py-16">
      <Reveal>
        <div className="mx-auto max-w-[1180px]">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-cobalt">{eyebrow}</p>
          <h2 className="mt-3 max-w-3xl font-display text-[clamp(1.9rem,4.6vw,3.4rem)] font-semibold tracking-tight">
            {title} <em className="font-editorial">{accent}</em>
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-muted md:text-base">{lead}</p>
          <div className="mt-8">{children}</div>
        </div>
      </Reveal>
    </section>
  );
}
