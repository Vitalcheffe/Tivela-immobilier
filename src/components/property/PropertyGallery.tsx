'use client';

import { useState, useCallback, useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

export interface GalleryImage {
  src: string;
  alt: string;
}

export function PropertyGallery({ images }: { images: GalleryImage[] }) {
  const [idx, setIdx] = useState(0);
  const [lightbox, setLightbox] = useState(false);

  const go = useCallback(
    (d: number) => setIdx((i) => (i + d + images.length) % images.length),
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

  return (
    <div>
      <div className="grid gap-2 md:grid-cols-4 md:grid-rows-2 md:h-[460px]">
        <button type="button" onClick={() => { setIdx(0); setLightbox(true); }} className={`relative overflow-hidden rounded-xl bg-surface min-h-[240px] ${side.length ? 'md:col-span-2 md:row-span-2' : 'md:col-span-4 md:row-span-2'}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={tiles[0]?.src} alt={tiles[0]?.alt ?? ''} className="absolute inset-0 h-full w-full object-cover" />
        </button>
        {side.map((im, i) => {
          const span =
            side.length === 1
              ? 'md:col-span-2 md:row-span-2'
              : side.length === 2 || (side.length === 3 && i === side.length - 1)
                ? 'md:col-span-2'
                : '';
          return (
            <button key={im.src + i} type="button" onClick={() => { setIdx(i + 1); setLightbox(true); }} className={`relative hidden md:block overflow-hidden rounded-xl bg-surface ${span}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={im.src} alt={im.alt} className="absolute inset-0 h-full w-full object-cover" />
            </button>
          );
        })}
      </div>

      {lightbox ? (
        <div className="fixed inset-0 z-[90] bg-ink/90 flex items-center justify-center p-4" onClick={() => setLightbox(false)}>
          <button className="absolute top-5 end-5 text-white" aria-label="Close"><X size={26} /></button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={current.src} alt={current.alt} className="max-h-full max-w-full object-contain rounded-lg" onClick={(e) => e.stopPropagation()} />
          <button onClick={(e) => { e.stopPropagation(); go(-1); }} className="absolute start-4 text-white" aria-label="Previous"><ChevronLeft size={32} /></button>
          <button onClick={(e) => { e.stopPropagation(); go(1); }} className="absolute end-4 text-white" aria-label="Next"><ChevronRight size={32} /></button>
        </div>
      ) : null}
    </div>
  );
}
