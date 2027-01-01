'use client';

import type { ComponentProps } from 'react';
import { Link, useRouter } from '@/i18n/navigation';

type Props = ComponentProps<typeof Link>;

export function TransitionLink({ href, onClick, ...props }: Props) {
  const router = useRouter();
  return (
    <Link
      href={href}
      {...props}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        if (typeof document === 'undefined' || !document.startViewTransition) return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        event.preventDefault();
        const target = typeof href === 'string' ? href : href.pathname ?? '/';
        document.startViewTransition(() => {
          router.push(target);
        });
      }}
    />
  );
}
