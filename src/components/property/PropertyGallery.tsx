'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { IVORY_BLUR } from '@/lib/blur';

export interface GalleryImage {
  src: string;
  alt: string;
}

export function PropertyGallery({
  images,
  allLabel = 'Photos'
}: {
  images: GalleryImage[];
  allLabel?: string;
}) {
  const [idx, setIdx] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const [zoom, setZoom] = useState(1);
  const touch = useRef<{ x: number; y: number; dist: number | null }>({ x: 0, y: 0, dist: null });

  const go = useCallback(
    (d: number) => {
      setIdx((i) => (i + d + images.length) % images.length);
      setZoom(1);
    },
    [images.length]
  );

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(false);
      if (e.key === 'ArrowLeft') go(-1);
      if (e.key === 'ArrowRight') go(1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightbox, go]);

  const current = images[idx] ?? images[0];
  if (!current) return null;
  const tiles = images.slice(0, 5);
  const side = tiles.slice(1);

  function pinchDistance(event: React.TouchEvent) {
    if (event.touches.length < 2) return null;
    const a = event.touches[0];
    const b = event.touches[1];
    return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
  }

  return (
    <div>
      <div className="relative md:hidden">
        <button
          type="button"
          className="relative block aspect-[4/3] w-full overflow-hidden border border-[#E7E3DC] bg-white"
          onClick={() => {
            setLightbox(true);
            setZoom(1);
          }}
          onTouchStart={(event) => {
            touch.current.x = event.changedTouches[0]?.clientX ?? 0;
          }}
          onTouchEnd={(event) => {
            const dx = (event.changedTouches[0]?.clientX ?? 0) - touch.current.x;
            if (dx > 40) go(-1);
            if (dx < -40) go(1);
          }}
        >
          <Image src={current.src} alt={current.alt} fill priority sizes="100vw" placeholder="blur" blurDataURL={IVORY_BLUR} className="object-cover" />
          <span className="absolute bottom-3 end-3 bg-[#111111] px-3 py-2 text-xs font-semibold text-white">
            {idx + 1} / {images.length} · {allLabel}
          </span>
        </button>
      </div>

      <div className="hidden gap-2 md:grid md:grid-cols-4 md:grid-rows-2 md:h-[460px]">
        <button type="button" onClick={() => { setIdx(0); setLightbox(true); }} className={`relative overflow-hidden rounded-xl bg-surface min-h-[240px] ${side.length ? 'md:col-span-2 md:row-span-2' : 'md:col-span-4 md:row-span-2'}`}>
          <Image src={tiles[0]?.src ?? current.src} alt={tiles[0]?.alt ?? ''} fill priority sizes="(max-width: 768px) 100vw, 50vw" placeholder="blur" blurDataURL={IVORY_BLUR} className="object-cover" />
        </button>
        {side.map((im, i) => {
          const span =
            side.length === 1
              ? 'md:col-span-2 md:row-span-2'
              : side.length === 2 || (side.length === 3 && i === side.length - 1)
                ? 'md:col-span-2'
                : '';
          return (
            <button key={im.src + i} type="button" onClick={() => { setIdx(i + 1); setLightbox(true); }} className={`relative overflow-hidden rounded-xl bg-surface ${span}`}>
              <Image src={im.src} alt={im.alt} fill sizes="25vw" placeholder="blur" blurDataURL={IVORY_BLUR} className="object-cover" />
            </button>
          );
        })}
      </div>

      {lightbox ? (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#111111] p-4"
          onClick={() => setLightbox(false)}
          onTouchStart={(event) => {
            touch.current.x = event.changedTouches[0]?.clientX ?? 0;
            touch.current.dist = pinchDistance(event);
          }}
          onTouchMove={(event) => {
            const dist = pinchDistance(event);
            if (dist && touch.current.dist) {
              const next = Math.min(3, Math.max(1, zoom * (dist / touch.current.dist)));
              setZoom(next);
              touch.current.dist = dist;
            }
          }}
          onTouchEnd={(event) => {
            if (zoom > 1.05) return;
            const dx = (event.changedTouches[0]?.clientX ?? 0) - touch.current.x;
            if (dx > 40) go(-1);
            if (dx < -40) go(1);
          }}
        >
          <button className="absolute end-5 top-5 grid min-h-11 min-w-11 place-items-center text-white" aria-label="Close" style={{ top: 'max(1.25rem, env(safe-area-inset-top))' }}>
            <X size={26} />
          </button>
          <div className="relative h-[80vh] w-full max-w-5xl" onClick={(e) => e.stopPropagation()} style={{ transform: `scale(${zoom})` }}>
            <Image src={current.src} alt={current.alt} fill sizes="100vw" className="object-contain" />
          </div>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); go(-1); }}
            className="absolute start-3 grid min-h-11 min-w-11 place-items-center text-white"
            aria-label="Previous"
          >
            <ChevronLeft size={32} className="rtl:rotate-180" />
          </button>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); go(1); }}
            className="absolute end-3 grid min-h-11 min-w-11 place-items-center text-white"
            aria-label="Next"
          >
            <ChevronRight size={32} className="rtl:rotate-180" />
          </button>
        </div>
      ) : null}
    </div>
  );
}
