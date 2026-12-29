'use client';

import type { ReactNode } from 'react';
import { useReducedMotion } from 'framer-motion';

export function PageTransitionShell({
  children,
  className
}: {
  children: ReactNode;
  className?: string;
}) {
  const reduced = useReducedMotion();

  return (
    <div
      className={className}
      style={
        reduced
          ? undefined
          : { animation: 'tivela-page-in 0.72s cubic-bezier(0.22, 1, 0.36, 1) both' }
      }
    >
      <style>{`@keyframes tivela-page-in{from{opacity:0}to{opacity:1}}`}</style>
      {children}
    </div>
  );
}
