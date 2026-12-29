'use client';

import { useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X, Expand } from 'lucide-react';

export interface GalleryImage {
  src: string;
  alt: string;
}

export function PropertyGallery({ images }: { images: GalleryImage[] }) {
  const [idx, setIdx] = useState(0);
  const [lightbox, setLightbox] = useState(false);
  const [dir, setDir] = useState(1);

  const go = useCallback(
    (d: number) => {
      setDir(d);
      setIdx((i) => (i + d + images.length) % images.length);
    },
    [images.length]
  );

  const current = images[idx];

  return (
    <div className="relative">
      {/* Vue principale */}
      <div className="relative aspect-[16/10] md:aspect-[21/9] overflow-hidden rounded-[3px] bg-charcoal group">
        <AnimatePresence mode="wait" custom={dir}>
          <motion.img
            key={current.src}
            src={current.src}
            alt={current.alt}
            custom={dir}
            initial={{ opacity: 0, x: dir * 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: dir * -30 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="h-full w-full object-cover"
          />
        </AnimatePresence>

        {images.length > 1 ? (
          <>
            <button
              onClick={() => go(-1)}
              aria-label="Précédent"
              className="absolute inset-y-0 start-0 w-16 md:w-20 flex items-center justify-start ps-3 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-r from-obsidian/40 to-transparent"
            >
              <ChevronLeft size={26} className="text-alabaster/90 drop-shadow rtl:rotate-180" />
            </button>
            <button
              onClick={() => go(1)}
              aria-label="Suivant"
              className="absolute inset-y-0 end-0 w-16 md:w-20 flex items-center justify-end pe-3 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-l from-obsidian/40 to-transparent"
            >
              <ChevronRight size={26} className="text-alabaster/90 drop-shadow rtl:rotate-180" />
            </button>
          </>
        ) : null}

        <button
          onClick={() => setLightbox(true)}
          className="absolute bottom-4 end-4 flex items-center justify-center w-10 h-10 rounded-full bg-obsidian/70 backdrop-blur border border-limestone/20 text-alabaster/90 hover:text-brass hover:border-brass/50 transition-colors"
          aria-label="Plein écran"
        >
          <Expand size={15} />
        </button>

        <div className="absolute bottom-4 start-4 flex items-center gap-1.5">
          {images.map((im, i) => (
            <button
              key={im.src}
              onClick={() => { setDir(i > idx ? 1 : -1); setIdx(i); }}
              aria-label={`Image ${i + 1}`}
              className={`h-1 rounded-full transition-all duration-500 ${i === idx ? 'w-8 bg-brass' : 'w-3 bg-alabaster/40 hover:bg-alabaster/70'}`}
            />
          ))}
        </div>
      </div>

      {/* Mosaïque */}
      {images.length > 1 ? (
        <div className="mt-3 grid grid-cols-4 md:grid-cols-6 gap-2">
          {images.map((im, i) => (
            <button
              key={im.src}
              onClick={() => { setDir(i > idx ? 1 : -1); setIdx(i); }}
              className={`aspect-[4/3] rounded-[2px] overflow-hidden border transition-all duration-500 ${
                i === idx ? 'border-brass/70 opacity-100' : 'border-transparent opacity-55 hover:opacity-95'
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={im.src} alt="" className="h-full w-full object-cover" loading="lazy" />
            </button>
          ))}
        </div>
      ) : null}

      {/* Lightbox */}
      <AnimatePresence>
        {lightbox ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="fixed inset-0 z-[90] bg-obsidian/95 backdrop-blur-xl flex items-center justify-center p-4 md:p-10"
            onClick={() => setLightbox(false)}
          >
            <button className="absolute top-5 end-5 text-alabaster/70 hover:text-brass" aria-label="Fermer">
              <X size={26} />
            </button>
            <motion.img
              src={current.src}
              alt={current.alt}
              initial={{ scale: 0.97, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="max-h-full max-w-full object-contain rounded-[2px]"
              onClick={(e) => e.stopPropagation()}
            />
            <div className="absolute bottom-6 text-[11px] uppercase tracking-[0.2em] text-slate">
              {idx + 1} / {images.length}
            </div>
            {images.length > 1 ? (
              <>
                <button
                  onClick={(e) => { e.stopPropagation(); go(-1); }}
                  className="absolute inset-y-0 start-0 w-20 flex items-center justify-center text-alabaster/60 hover:text-brass"
                  aria-label="Précédent"
                >
                  <ChevronLeft size={32} className="rtl:rotate-180" />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); go(1); }}
                  className="absolute inset-y-0 end-0 w-20 flex items-center justify-center text-alabaster/60 hover:text-brass"
                  aria-label="Suivant"
                >
                  <ChevronRight size={32} className="rtl:rotate-180" />
                </button>
              </>
            ) : null}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
