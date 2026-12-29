import { Reveal } from '@/components/providers/Reveal';

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  light = false,
  center = false
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  light?: boolean;
  center?: boolean;
}) {
  return (
    <Reveal className={`max-w-3xl ${center ? 'mx-auto text-center' : ''}`}>
      <p className={`eyebrow mb-5 ${light ? 'text-cobalt' : 'text-cobalt'}`}>{eyebrow}</p>
      <h2
        className={`font-display text-4xl md:text-5xl leading-[1.08] font-semibold ${
          light ? 'text-ink' : 'text-ink'
        }`}
      >
        {title}
      </h2>
      {subtitle ? (
        <p className={`mt-5 text-[15px] leading-relaxed max-w-2xl text-muted ${center ? 'mx-auto' : ''}`}>
          {subtitle}
        </p>
      ) : null}
    </Reveal>
  );
}
