'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { useReducedMotion } from 'framer-motion';
import { IVORY_BLUR } from '@/lib/blur';

function isHls(url: string): boolean {
  return /\.m3u8($|\?)/i.test(url);
}

function connectionIsWifi(): boolean {
  const connection = (navigator as Navigator & { connection?: { type?: string; saveData?: boolean } }).connection;
  if (!connection) return false;
  if (connection.saveData) return false;
  return connection.type === 'wifi';
}

export function CinematicVideo({
  src,
  poster,
  className = '',
  label
}: {
  src?: string | null;
  poster: string;
  className?: string;
  label?: string;
}) {
  const reduce = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [allowVideo, setAllowVideo] = useState(false);

  useEffect(() => {
    if (reduce) return;
    const mobile = window.matchMedia('(max-width: 767px)').matches;
    if (!mobile || connectionIsWifi()) {
      setAllowVideo(true);
      return;
    }
    const enable = () => setAllowVideo(true);
    window.addEventListener('pointerdown', enable, { once: true, passive: true });
    window.addEventListener('keydown', enable, { once: true });
    window.addEventListener('scroll', enable, { once: true, passive: true });
    return () => {
      window.removeEventListener('pointerdown', enable);
      window.removeEventListener('keydown', enable);
      window.removeEventListener('scroll', enable);
    };
  }, [reduce]);

  const playable = Boolean(src) && !reduce && !failed && allowVideo;

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !src || !playable) return;

    let hls: { destroy: () => void } | null = null;
    let cancelled = false;

    async function attach() {
      if (!video || !src) return;
      if (isHls(src)) {
        if (video.canPlayType('application/vnd.apple.mpegurl')) {
          video.src = src;
          return;
        }
        try {
          const mod = await import('hls.js');
          const Hls = mod.default;
          if (cancelled || !Hls.isSupported()) {
            setFailed(true);
            return;
          }
          const instance = new Hls({ enableWorker: true, maxBufferLength: 12 });
          instance.loadSource(src);
          instance.attachMedia(video);
          hls = instance;
        } catch {
          setFailed(true);
        }
        return;
      }
      video.src = src;
    }

    void attach();
    return () => {
      cancelled = true;
      hls?.destroy();
    };
  }, [src, playable]);

  return (
    <div className={`absolute inset-0 overflow-hidden bg-[#111111] ${className}`}>
      <Image src={poster} alt="" fill priority quality={50} sizes="(max-width: 768px) 100vw, 100vw" placeholder="blur" blurDataURL={IVORY_BLUR} className="object-cover" />
      {playable ? (
        <video
          ref={videoRef}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${ready ? 'opacity-100' : 'opacity-0'}`}
          poster={poster}
          muted
          loop
          playsInline
          autoPlay
          preload="none"
          onCanPlay={() => setReady(true)}
          onError={() => setFailed(true)}
        />
      ) : null}
      {label ? (
        <p className="absolute end-4 top-24 z-10 max-w-[min(100%-2rem,22rem)] rounded-full border border-white/40 bg-[#111111]/55 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-white md:top-28">
          {label}
        </p>
      ) : null}
    </div>
  );
}
