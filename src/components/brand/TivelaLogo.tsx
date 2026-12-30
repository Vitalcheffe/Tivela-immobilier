'use client';

import { useId } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { EDITORIAL_EASE } from '@/components/motion/ease';
import { TIVELA_MARK_NODES, TIVELA_MARK_PATHS, TIVELA_MARK_VIEWBOX } from './mark';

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
  sm: { mark: 28, word: 15, caption: 8, tracking: '-0.04em', gap: 8 },
  md: { mark: 36, word: 18, caption: 9, tracking: '-0.045em', gap: 10 },
  lg: { mark: 64, word: 26, caption: 10, tracking: '-0.05em', gap: 14 },
  xl: { mark: 112, word: 36, caption: 11, tracking: '-0.05em', gap: 16 }
} as const;

const THEME = {
  light: { stroke: '#111114', text: '#111114', caption: '#8A8F98', node: '#2F55FF' },
  dark: { stroke: '#F7F8FB', text: '#F7F8FB', caption: 'rgba(247,248,251,0.62)', node: '#8EA2FF' },
  champagne: { stroke: '#F7F8FB', text: '#F7F8FB', caption: 'rgba(247,248,251,0.62)', node: '#8EA2FF' }
} as const;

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
      viewBox={TIVELA_MARK_VIEWBOX}
      width={pixel}
      height={pixel}
      role="img"
      aria-label={title}
      className="block shrink-0 overflow-visible"
    >
      <title>{title}</title>
      <g fill="none" stroke={colors.stroke} strokeLinecap="round" strokeLinejoin="round">
        {TIVELA_MARK_PATHS.map((path, index) => (
          <motion.path
            key={`${uid}-${path.d}`}
            d={path.d}
            strokeWidth={path.w}
            initial={play ? { pathLength: 0, opacity: 0 } : false}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={
              play
                ? { pathLength: { duration: 0.9, delay: index * 0.12, ease: EDITORIAL_EASE }, opacity: { duration: 0.2, delay: index * 0.12 } }
                : { duration: 0 }
            }
          />
        ))}
      </g>
      {TIVELA_MARK_NODES.map((node) => (
        <circle key={`${node.cx}-${node.cy}`} cx={node.cx} cy={node.cy} r={node.r} fill={colors.node} />
      ))}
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
      transition={play ? { duration: 0.7, delay: 0.42, ease: EDITORIAL_EASE } : { duration: 0 }}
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
        tivela
      </span>
      {caption ? (
        <span
          className="mt-1.5 uppercase leading-none"
          style={{
            color: colors.caption,
            fontSize: metrics.caption,
            letterSpacing: '0.18em'
          }}
        >
          Maroc · EAU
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
  const mark = <MarkSvg theme={theme} animated={animated} replayKey={replayKey} pixel={metrics.mark} title={title} />;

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

export function TivelaMark({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <span dir="ltr" className={`inline-flex items-center justify-center ${className}`}>
      <svg viewBox={TIVELA_MARK_VIEWBOX} className="h-full w-full overflow-visible" aria-hidden="true">
        <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
          {TIVELA_MARK_PATHS.map((path) => (
            <path key={path.d} d={path.d} strokeWidth={path.w} />
          ))}
        </g>
        {TIVELA_MARK_NODES.map((node) => (
          <circle key={`${node.cx}-${node.cy}`} cx={node.cx} cy={node.cy} r={node.r} fill="#2F55FF" />
        ))}
      </svg>
    </span>
  );
}

export function TivelaWordmark({ className = '' }: { className?: string }) {
  return (
    <span dir="ltr" className={`inline-flex items-center gap-2 text-ink ${className}`}>
      <TivelaMark className="h-7 w-7" />
      <span className="text-[15px] font-semibold leading-none tracking-[-0.04em]">tivela</span>
    </span>
  );
}
