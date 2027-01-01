'use client';

import { useEffect, useRef, useState } from 'react';
import { formatNumber } from '@/lib/currency';

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function AnimatedFigure({
  value,
  locale,
  className = ''
}: {
  value: number;
  locale: string;
  className?: string;
}) {
  const [shown, setShown] = useState(value);
  const shownRef = useRef(value);

  useEffect(() => {
    const target = value;
    if (prefersReducedMotion() || Math.round(shownRef.current) === Math.round(target)) {
      shownRef.current = target;
      setShown(target);
      return;
    }
    const origin = shownRef.current;
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 420);
      const eased = 1 - Math.pow(1 - t, 3);
      const next = origin + (target - origin) * eased;
      shownRef.current = next;
      setShown((current) => (t < 1 && Math.round(current) === Math.round(next) ? current : next));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return <span className={`tabular-nums ${className}`}>{formatNumber(Math.round(shown), locale)}</span>;
}
