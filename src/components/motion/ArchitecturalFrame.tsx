'use client';

import Image from 'next/image';
import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';

function CornerHairline({
  position,
  edges
}: {
  position: string;
  edges: string;
}) {
  return (
    <span aria-hidden="true" className={`pointer-events-none absolute h-6 w-6 ${position} ${edges} border-[#111111]/45`}>
      <span className={`absolute inset-[1px] ${edges} border-[#F6F1E8]`} />
    </span>
  );
}

export function ArchitecturalFrame({
  src,
  alt,
  className = '',
  sizes = '(max-width: 768px) 100vw, 50vw',
  priority = false
}: {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [-18, 18]);

  return (
    <div ref={ref} className={`group relative overflow-hidden bg-[#111] ${className}`}>
      <motion.div className="absolute inset-[-8%] h-[116%] w-[116%]" style={{ y }}>
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
        />
      </motion.div>
      <CornerHairline position="start-3 top-3" edges="border-s-2 border-t-2" />
      <CornerHairline position="end-3 top-3" edges="border-e-2 border-t-2" />
      <CornerHairline position="start-3 bottom-3" edges="border-s-2 border-b-2" />
      <CornerHairline position="end-3 bottom-3" edges="border-e-2 border-b-2" />
    </div>
  );
}
