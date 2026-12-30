'use client';

import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

function isHls(url: string): boolean {
  return /\.m3u8($|\?)/i.test(url);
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
  const playable = Boolean(src) && !reduce && !failed;

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !src || reduce) return;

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
  }, [src, reduce]);

  return (
    <div className={`absolute inset-0 overflow-hidden bg-[#111111] ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={poster} alt="" className="absolute inset-0 h-full w-full object-cover" />
      {playable ? (
        <video
          ref={videoRef}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${ready ? 'opacity-100' : 'opacity-0'}`}
          poster={poster}
          muted
          loop
          playsInline
          autoPlay
          preload="metadata"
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
