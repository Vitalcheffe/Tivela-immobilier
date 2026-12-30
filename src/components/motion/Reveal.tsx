'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { EDITORIAL_EASE } from '@/components/motion/ease';

export function Reveal({
  children,
  className = '',
  delay = 0
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-8% 0px' }}
      transition={{ duration: 0.55, delay, ease: EDITORIAL_EASE }}
    >
      {children}
    </motion.div>
  );
}
