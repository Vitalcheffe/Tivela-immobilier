'use client';

import { useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Link } from '@/i18n/navigation';
import { EDITORIAL_SPRING } from '@/components/motion/ease';

export function MagneticLink({
  href,
  children,
  className = '',
  strength = 16,
  fullWidth = false
}: {
  href: string;
  children: ReactNode;
  className?: string;
  strength?: number;
  fullWidth?: boolean;
}) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLAnchorElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [hover, setHover] = useState(false);

  function onMove(event: PointerEvent<HTMLAnchorElement>) {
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
    <motion.div className={fullWidth ? 'flex w-full' : 'inline-flex'} animate={reduced ? undefined : { x: offset.x, y: offset.y }} transition={EDITORIAL_SPRING}>
      <Link
        ref={ref}
        href={href}
        className={`relative isolate inline-flex items-center justify-center overflow-hidden rounded-full px-6 py-3 text-sm font-semibold ${fullWidth ? 'w-full' : ''} ${className}`}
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
      </Link>
    </motion.div>
  );
}
