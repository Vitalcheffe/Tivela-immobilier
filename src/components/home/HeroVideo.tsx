'use client';

import { useEffect, useRef, useState } from 'react';

const VIDEO = process.env.NEXT_PUBLIC_HERO_VIDEO_URL || '/media/placeholder/hero-kenburns.mp4';

function connectionIsWifi(): boolean {
  const connection = (navigator as Navigator & { connection?: { type?: string; saveData?: boolean } }).connection;
  if (!connection) return false;
  if (connection.saveData) return false;
  return connection.type === 'wifi';
}

export function HeroVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [play, setPlay] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const mobile = window.matchMedia('(max-width: 767px)').matches;
    const start = () => setPlay(true);
    if (!mobile || connectionIsWifi()) {
      const idle = window.requestIdleCallback ? window.requestIdleCallback(start, { timeout: 1800 }) : window.setTimeout(start, 1200);
      return () => {
        if (window.cancelIdleCallback && typeof idle === 'number') window.cancelIdleCallback(idle);
        else window.clearTimeout(idle as number);
      };
    }
    window.addEventListener('pointerdown', start, { once: true, passive: true });
    return () => window.removeEventListener('pointerdown', start);
  }, []);

  useEffect(() => {
    if (!play || !videoRef.current) return;
    videoRef.current.src = VIDEO;
  }, [play]);

  if (!play) return null;
  return (
    <video
      ref={videoRef}
      className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${ready ? 'opacity-100' : 'opacity-0'}`}
      muted
      loop
      playsInline
      autoPlay
      preload="none"
      onCanPlay={() => setReady(true)}
    />
  );
}
