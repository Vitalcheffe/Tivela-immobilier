'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';
import { ShieldCheck } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { TivelaLogo } from '@/components/brand/TivelaLogo';
import { EDITORIAL_EASE } from '@/components/motion/ease';
import type { AuthCopy } from './copy';

export function AuthVisualPanel({ copy, compact = false }: { copy: AuthCopy; compact?: boolean }) {
  return (
    <aside className={`relative overflow-hidden ${compact ? 'h-[280px] md:hidden' : 'hidden md:sticky md:top-0 md:block md:h-dvh'}`}>
      <motion.div
        className="absolute inset-0"
        initial={{ scale: 1.06 }}
        animate={{ scale: 1 }}
        transition={{ duration: 1.4, ease: EDITORIAL_EASE }}
      >
        <Image
          src="/media/editorial/villa-pool-modern.jpg"
          alt={copy.visualAlt}
          fill
          priority
          sizes={compact ? '100vw' : '(min-width: 768px) 50vw, 100vw'}
          className="object-cover object-center"
        />
      </motion.div>
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(126,182,234,0.12)_0%,transparent_40%,rgba(238,241,245,0.35)_100%)]" />
      <div className={`relative flex h-full flex-col justify-between ${compact ? 'p-5' : 'p-8 lg:p-10'}`}>
        <Link href="/" aria-label="Tivela" className="inline-flex w-fit rounded-full bg-white/80 px-3 py-2 shadow-glass backdrop-blur-xl">
          <TivelaLogo theme="light" size={compact ? 'sm' : 'md'} />
        </Link>
        {compact ? (
          <p className="glass max-w-full rounded-[18px] px-3 py-2 text-[10px] font-medium leading-4 tracking-[-0.01em] text-ink/80">{copy.trust}</p>
        ) : (
          <div className="glass max-w-lg rounded-[24px] px-4 py-3.5 text-ink">
            <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-cobalt">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cobalt/60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-cobalt" />
              </span>
              {copy.live}
            </p>
            <p className="mt-2 text-[13px] leading-6 text-ink/80">{copy.trust}</p>
            <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-muted">
              <ShieldCheck size={14} className="text-cobalt" />
              Tivela
            </p>
          </div>
        )}
      </div>
    </aside>
  );
}
