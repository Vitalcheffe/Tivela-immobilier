'use client';

import { motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';

export function ScrollProgressBar({
  tone = 'champagne'
}: {
  tone?: 'champagne' | 'obsidian';
}) {
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.35 });
  const color = tone === 'obsidian' ? '#111111' : '#C4A574';

  if (reduced) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-[80] h-[2px] origin-left"
        style={{ background: color, transform: 'scaleX(0)' }}
      />
    );
  }

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[80] h-[2px] origin-left"
      style={{ scaleX, background: color }}
    />
  );
}
