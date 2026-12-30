'use client';

import { useId } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { EDITORIAL_EASE } from '@/components/motion/ease';

export type TivelaLogoVariant = 'mark' | 'lockup' | 'stacked';
export type TivelaLogoTheme = 'dark' | 'light' | 'champagne';
export type TivelaLogoSize = 'sm' | 'md' | 'lg' | 'xl';

export interface TivelaLogoProps {
  variant?: TivelaLogoVariant;
  theme?: TivelaLogoTheme;
  size?: TivelaLogoSize;
  animated?: boolean;
  caption?: boolean;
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
  { d: 'M8 46.5 H72', delay: 0 },
  { d: 'M8 43.2 V49.8', delay: 0.08 },
  { d: 'M72 43.2 V49.8', delay: 0.08 },
  { d: 'M12 46.5 L28.5 20.5 L40 31.2', delay: 0.16 },
  { d: 'M40 31.2 L51.5 16.8 L68 46.5', delay: 0.28 },
  { d: 'M20.5 46.5 L28.5 29.2 L35.4 34.4', delay: 0.4 },
  { d: 'M44.6 34.4 L51.5 25.6 L59.5 46.5', delay: 0.5 },
  { d: 'M40 31.2 V64.5', delay: 0.58 },
  { d: 'M29.5 64.5 H50.5', delay: 0.7 },
  { d: 'M40 27.4 L42.4 31.2 L40 35 L37.6 31.2 Z', delay: 0.78 }
] as const;

function MarkSvg({
  theme,
  animated,
  replayKey,
  pixel,
  title
}: {
  theme: TivelaLogoTheme;
  animated: boolean;
  replayKey: number;
  pixel: number;
  title: string;
}) {
  const reduced = useReducedMotion();
  const uid = useId();
  const colors = THEME[theme];
  const play = animated && !reduced;

  return (
    <svg
      key={replayKey}
      viewBox="0 0 80 80"
      width={pixel}
      height={pixel}
      role="img"
      aria-label={title}
      className="block shrink-0 overflow-visible"
    >
      <title>{title}</title>
      <g fill="none" stroke={colors.stroke} strokeWidth="2.05" strokeLinecap="square" strokeLinejoin="miter">
        {DRAW_PATHS.map((path, index) => (
          <motion.path
            key={`${uid}-${path.d}`}
            d={path.d}
            initial={play ? { pathLength: 0, opacity: 0 } : false}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={
              play
                ? { pathLength: { duration: 1.05, delay: path.delay, ease: EDITORIAL_EASE }, opacity: { duration: 0.2, delay: path.delay } }
                : { duration: 0 }
            }
            stroke={index >= 5 && index <= 6 ? colors.mute : colors.stroke}
            strokeWidth={index >= 5 && index <= 6 ? 1.2 : 2.05}
          />
        ))}
      </g>
    </svg>
  );
}

function Wordmark({
  theme,
  size,
  caption,
  animated,
  stacked
}: {
  theme: TivelaLogoTheme;
  size: TivelaLogoSize;
  caption: boolean;
  animated: boolean;
  stacked: boolean;
}) {
  const reduced = useReducedMotion();
  const colors = THEME[theme];
  const metrics = SIZE[size];
  const play = animated && !reduced;

  return (
    <motion.span
      className={`inline-flex flex-col ${stacked ? 'items-center text-center' : 'items-start'}`}
      initial={play ? { opacity: 0, y: 8 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={play ? { duration: 0.8, delay: 0.72, ease: EDITORIAL_EASE } : { duration: 0 }}
    >
      <span
        className="font-semibold leading-none"
        style={{
          color: colors.text,
          fontSize: metrics.word,
          letterSpacing: metrics.tracking,
          fontFamily: 'var(--font-sans)'
        }}
      >
        TIVELA
      </span>
      {caption ? (
        <span
          className="mt-1.5 uppercase leading-none"
          style={{
            color: colors.caption,
            fontSize: metrics.caption,
            letterSpacing: '0.22em'
          }}
        >
          Maroc · Émirats
        </span>
      ) : null}
    </motion.span>
  );
}

export function TivelaLogo({
  variant = 'lockup',
  theme = 'light',
  size = 'md',
  animated = false,
  caption = false,
  replayKey = 0,
  className = '',
  title = 'Tivela'
}: TivelaLogoProps) {
  const metrics = SIZE[size];
  const mark = (
    <MarkSvg theme={theme} animated={animated} replayKey={replayKey} pixel={metrics.mark} title={title} />
  );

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
        <Wordmark theme={theme} size={size} caption={caption} animated={animated} stacked />
      </span>
    );
  }

  return (
    <span dir="ltr" className={`inline-flex items-center ${className}`} style={{ gap: metrics.gap }}>
      {mark}
      <Wordmark theme={theme} size={size} caption={caption} animated={animated} stacked={false} />
    </span>
  );
}

/** Compact mark used by header, footer, and workspace chrome. */
export function TivelaMark({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <span dir="ltr" className={`inline-flex items-center justify-center ${className}`}>
      <svg viewBox="0 0 80 80" className="h-full w-full overflow-visible" aria-hidden="true">
        <g fill="none" stroke="currentColor" strokeWidth="2.05" strokeLinecap="square" strokeLinejoin="miter">
          {DRAW_PATHS.map((path, index) => (
            <path
              key={path.d}
              d={path.d}
              opacity={index >= 5 && index <= 6 ? 0.45 : 1}
              strokeWidth={index >= 5 && index <= 6 ? 1.2 : 2.05}
            />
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
