'use client';

import dynamic from 'next/dynamic';

export type TivelaLogoVariant = 'mark' | 'lockup' | 'stacked';
export type TivelaLogoTheme = 'dark' | 'light' | 'champagne';
export type TivelaLogoSize = 'sm' | 'md' | 'lg' | 'xl';

export interface TivelaLogoProps {
  variant?: TivelaLogoVariant;
  theme?: TivelaLogoTheme;
  size?: TivelaLogoSize;
  animated?: boolean;
  caption?: boolean;
  /** Lockup tagline under the wordmark; defaults to the French brand caption. */
  captionText?: string;
  replayKey?: number;
  className?: string;
  title?: string;
}

const SIZE = {
  sm: { mark: 28, word: 13, caption: 8, tracking: '0.28em', gap: 10 },
  md: { mark: 44, word: 16, caption: 9, tracking: '0.32em', gap: 12 },
  lg: { mark: 72, word: 22, caption: 10, tracking: '0.34em', gap: 16 },
  xl: { mark: 128, word: 32, caption: 11, tracking: '0.38em', gap: 18 }
} as const;

const THEME = {
  light: { stroke: '#111111', mute: 'rgba(17,17,17,0.42)', text: '#111111', caption: '#6B6B6B' },
  dark: { stroke: '#F6F1E8', mute: 'rgba(246,241,232,0.45)', text: '#F6F1E8', caption: 'rgba(246,241,232,0.62)' },
  champagne: { stroke: '#F6F1E8', mute: 'rgba(246,241,232,0.45)', text: '#F6F1E8', caption: 'rgba(246,241,232,0.62)' }
} as const;

const DRAW_PATHS = [
  'M8 46.5 H72',
  'M8 43.2 V49.8',
  'M72 43.2 V49.8',
  'M12 46.5 L28.5 20.5 L40 31.2',
  'M40 31.2 L51.5 16.8 L68 46.5',
  'M20.5 46.5 L28.5 29.2 L35.4 34.4',
  'M44.6 34.4 L51.5 25.6 L59.5 46.5',
  'M40 31.2 V64.5',
  'M29.5 64.5 H50.5',
  'M40 27.4 L42.4 31.2 L40 35 L37.6 31.2 Z'
] as const;

const TivelaLogoAnimated = dynamic(() => import('@/components/brand/TivelaLogoAnimated').then((mod) => mod.TivelaLogoAnimated), {
  ssr: false
});

function StaticMark({ theme, pixel, title }: { theme: TivelaLogoTheme; pixel: number; title: string }) {
  const colors = THEME[theme];
  return (
    <svg viewBox="0 0 80 80" width={pixel} height={pixel} role="img" aria-label={title} className="block shrink-0 overflow-visible">
      <title>{title}</title>
      <g fill="none" stroke={colors.stroke} strokeWidth="2.05" strokeLinecap="square" strokeLinejoin="miter">
        {DRAW_PATHS.map((d, index) => (
          <path key={d} d={d} stroke={index >= 5 && index <= 6 ? colors.mute : colors.stroke} strokeWidth={index >= 5 && index <= 6 ? 1.2 : 2.05} />
        ))}
      </g>
    </svg>
  );
}

function StaticWordmark({
  theme,
  size,
  caption,
  captionText,
  stacked
}: {
  theme: TivelaLogoTheme;
  size: TivelaLogoSize;
  caption: boolean;
  captionText: string;
  stacked: boolean;
}) {
  const colors = THEME[theme];
  const metrics = SIZE[size];
  return (
    <span className={`inline-flex flex-col ${stacked ? 'items-center text-center' : 'items-start'}`}>
      <span className="font-semibold leading-none" style={{ color: colors.text, fontSize: metrics.word, letterSpacing: metrics.tracking, fontFamily: 'var(--font-sans)' }}>
        TIVELA
      </span>
      {caption ? (
        <span className="mt-1.5 uppercase leading-none" style={{ color: colors.caption, fontSize: metrics.caption, letterSpacing: '0.22em' }}>
          {captionText}
        </span>
      ) : null}
    </span>
  );
}

export function TivelaLogo(props: TivelaLogoProps) {
  const { variant = 'lockup', theme = 'light', size = 'md', animated = false, caption = false, captionText = 'Maroc · Émirats', className = '', title = 'Tivela' } = props;
  if (animated) return <TivelaLogoAnimated {...props} />;

  const metrics = SIZE[size];
  const mark = <StaticMark theme={theme} pixel={metrics.mark} title={title} />;

  if (variant === 'mark') {
    return (
      <span dir="ltr" className={`inline-flex items-center justify-center ${className}`} style={{ width: metrics.mark, height: metrics.mark }}>
        {mark}
      </span>
    );
  }

  if (variant === 'stacked') {
    return (
      <span dir="ltr" className={`inline-flex flex-col items-center ${className}`} style={{ gap: metrics.gap }}>
        {mark}
        <StaticWordmark theme={theme} size={size} caption={caption} captionText={captionText} stacked />
      </span>
    );
  }

  return (
    <span dir="ltr" className={`inline-flex items-center ${className}`} style={{ gap: metrics.gap }}>
      {mark}
      <StaticWordmark theme={theme} size={size} caption={caption} captionText={captionText} stacked={false} />
    </span>
  );
}

/** Compact mark used by header, footer, and workspace chrome. */
export function TivelaMark({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <span dir="ltr" className={`inline-flex items-center justify-center ${className}`}>
      <svg viewBox="0 0 80 80" className="h-full w-full overflow-visible" aria-hidden="true">
        <g fill="none" stroke="currentColor" strokeWidth="2.05" strokeLinecap="square" strokeLinejoin="miter">
          {DRAW_PATHS.map((d, index) => (
            <path key={d} d={d} opacity={index >= 5 && index <= 6 ? 0.45 : 1} strokeWidth={index >= 5 && index <= 6 ? 1.2 : 2.05} />
          ))}
        </g>
      </svg>
    </span>
  );
}

/** Horizontal lockup used by header and footer. */
export function TivelaWordmark({ className = '' }: { className?: string }) {
  return (
    <span dir="ltr" className={`inline-flex items-center gap-2.5 text-ink ${className}`}>
      <TivelaMark className="h-7 w-7" />
      <span className="inline-flex flex-col">
        <span className="text-[13px] font-semibold leading-none tracking-[0.28em]">TIVELA</span>
      </span>
    </span>
  );
}
