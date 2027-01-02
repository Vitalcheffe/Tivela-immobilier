'use client';

import { useEffect, useRef, useState } from 'react';

/* ------------------------------------------------------------------ */
/* Film de l'accueil : l'affiche est servie par le serveur (LCP), la    */
/* vidéo n'arrive qu'après le premier rendu, quand le navigateur est    */
/* inactif — et sur mobile, seulement en Wi-Fi ou au premier geste      */
/* (économie de données). Son coupé, boucle, plein cadre.               */
/* ------------------------------------------------------------------ */

export interface HeroFilmSource {
  portrait: string;
  landscape: string;
}

function connectionIsMetered(): boolean {
  const connection = (navigator as Navigator & { connection?: { type?: string; saveData?: boolean; effectiveType?: string } }).connection;
  if (!connection) return false;
  if (connection.saveData) return true;
  if (connection.type && connection.type !== 'wifi' && connection.type !== 'ethernet') return true;
  return false;
}

export function HeroFilm({ source }: { source: HeroFilmSource }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [play, setPlay] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const mobile = window.matchMedia('(max-width: 767px)').matches;
    const start = () => setPlay(true);
    if (!mobile || !connectionIsMetered()) {
      const idle = window.requestIdleCallback ? window.requestIdleCallback(start, { timeout: 2200 }) : window.setTimeout(start, 1500);
      return () => {
        if (window.cancelIdleCallback && typeof idle === 'number') window.cancelIdleCallback(idle);
        else window.clearTimeout(idle as number);
      };
    }
    window.addEventListener('pointerdown', start, { once: true, passive: true });
    window.addEventListener('touchstart', start, { once: true, passive: true });
    return () => {
      window.removeEventListener('pointerdown', start);
      window.removeEventListener('touchstart', start);
    };
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!play || !video) return;
    const wide = window.matchMedia('(min-width: 768px)').matches;
    video.src = wide ? source.landscape : source.portrait;
    video.load();
    video.play().catch(() => undefined);
  }, [play, source.landscape, source.portrait]);

  if (!play) return null;

  return (
    <video
      ref={videoRef}
      className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 motion-reduce:transition-none ${ready ? 'opacity-100' : 'opacity-0'}`}
      muted
      loop
      playsInline
      preload="auto"
      aria-hidden="true"
      role="presentation"
      tabIndex={-1}
      onCanPlay={() => setReady(true)}
      onError={() => setReady(false)}
    />
  );
}
