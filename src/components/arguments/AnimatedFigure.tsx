'use client';

import { useEffect, useRef, useState } from 'react';
import { formatNumber } from '@/lib/currency';

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function AnimatedFigure({
  value,
  locale,
  className = '',
  digits = 0
}: {
  value: number;
  locale: string;
  className?: string;
  digits?: number;
}) {
  const [shown, setShown] = useState(value);
  const shownRef = useRef(value);
  const factor = 10 ** digits;

  useEffect(() => {
    const target = value;
    const same = Math.round(shownRef.current * factor) === Math.round(target * factor);
    if (prefersReducedMotion() || same) {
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
      setShown((current) =>
        t < 1 && Math.round(current * factor) === Math.round(next * factor) ? current : next
      );
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [factor, value]);

  const display = digits > 0 ? shown : Math.round(shown);
  return <span className={`tabular-nums ${className}`}>{formatNumber(display, locale, digits)}</span>;
}
