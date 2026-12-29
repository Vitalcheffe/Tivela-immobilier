'use client';

import { useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { EDITORIAL_SPRING } from './ease';

export function MagneticButton({
  children,
  className = '',
  strength = 18,
  type = 'button',
  disabled,
  onClick,
  'aria-label': ariaLabel
}: {
  children: ReactNode;
  className?: string;
  strength?: number;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  onClick?: () => void;
  'aria-label'?: string;
}) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLButtonElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [hover, setHover] = useState(false);

  function onMove(event: PointerEvent<HTMLButtonElement>) {
    if (reduced || event.pointerType !== 'mouse' || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width - 0.5) * strength;
    const y = ((event.clientY - rect.top) / rect.height - 0.5) * strength;
    setOffset({ x, y });
  }

  function reset() {
    setOffset({ x: 0, y: 0 });
    setHover(false);
  }

  return (
    <motion.button
      ref={ref}
      type={type}
      className={`relative isolate inline-flex items-center justify-center overflow-hidden rounded-full border border-current px-6 py-3 text-sm font-semibold tracking-[0.08em] ${className}`}
      animate={reduced ? undefined : { x: offset.x, y: offset.y }}
      transition={EDITORIAL_SPRING}
      disabled={disabled}
      onClick={onClick}
      aria-label={ariaLabel}
      onPointerMove={onMove}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={reset}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 skew-x-[-18deg] bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{ transform: hover && !reduced ? 'translateX(420%)' : 'translateX(0%)' }}
      />
      <span className="relative z-10">{children}</span>
    </motion.button>
  );
}
