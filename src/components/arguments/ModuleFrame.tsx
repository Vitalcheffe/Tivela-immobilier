import { Reveal } from '@/components/motion/Reveal';

export function ModuleFrame({
  id,
  eyebrow,
  title,
  accent,
  children
}: {
  id: string;
  eyebrow: string;
  title: string;
  accent: string;
  lead?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-28 scroll-mb-28 px-4 py-12 pb-28 md:px-8 md:py-20 md:pb-20">
      <Reveal>
        <div className="mx-auto max-w-[1180px]">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-cobalt">{eyebrow}</p>
          <h2 className="mt-3 max-w-3xl font-display text-[clamp(2rem,5vw,3.6rem)] font-semibold tracking-tight">
            {title} <em className="font-editorial">{accent}</em>
          </h2>
          <div className="mt-8">{children}</div>
        </div>
      </Reveal>
    </section>
  );
}
