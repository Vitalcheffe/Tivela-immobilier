'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/* ------------------------------------------------------------------ */
/* Colonne du pied de page : ouverte sur grand écran, repliée en        */
/* accordéon sur téléphone (un seul panneau à la fois si l'on veut).     */
/* Rendu ouvert côté serveur (SEO, HTML identique au premier rendu),    */
/* puis replié après le montage sur petit écran.                         */
/* ------------------------------------------------------------------ */

export function FooterColumn({ title, children }: { title: string; children: ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    if (window.matchMedia('(max-width: 767px)').matches && ref.current) ref.current.open = false;
  }, []);

  return (
    <details ref={ref} open className="group">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-ink [&::-webkit-details-marker]:hidden md:cursor-default md:pointer-events-none">
        {title}
        <span aria-hidden className="text-lg leading-none text-muted transition-transform duration-200 group-open:rotate-45 md:hidden">
          +
        </span>
      </summary>
      <div className="mt-4">{children}</div>
    </details>
  );
}
