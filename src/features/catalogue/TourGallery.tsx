'use client';

import { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { tourEmbedUrl } from '@/features/offplan-immersive/tours';
import type { ProgrammeMediaItem } from '@/features/offplan-immersive/types';
import type { ProgrammeLocale } from '@/lib/programmes';
import { catalogueCopy } from './copy';

const Sphere = dynamic(() => import('@/features/offplan-immersive/SphereViewer').then((mod) => mod.SphereViewer), { ssr: false });

export function TourGallery({
  locale,
  media,
  gallery
}: {
  locale: ProgrammeLocale;
  media: ProgrammeMediaItem[];
  gallery: Array<{ src: string; alt: string; category?: string | null }>;
}) {
  const t = catalogueCopy(locale);
  const tours = media.filter((item) => item.kind === 'tour_iframe' || item.kind === 'photo360' || item.kind === 'drone_mp4' || item.kind === 'drone_hls');
  const categories = Array.from(new Set(gallery.map((item) => item.category).filter((value): value is string => Boolean(value))));
  const [category, setCategory] = useState('');
  const [open, setOpen] = useState<number | null>(null);
  const visible = useMemo(() => gallery.filter((item) => !category || item.category === category), [gallery, category]);

  if (!tours.length && !gallery.length) return null;

  return (
    <div className="grid gap-8">
      {tours.length > 0 ? (
        <div className="grid gap-4">
          {tours.map((item) => {
            const embed = item.kind === 'tour_iframe' ? tourEmbedUrl(item.url) : null;
            if (item.kind === 'photo360') return <Sphere key={item.id} src={item.url} label={item.title_fr || t.gallery} />;
            if (embed) {
              return <iframe key={item.id} src={embed} title={item.title_fr || t.gallery} className="h-[min(70vh,520px)] w-full rounded-[24px] border border-[#E7E3DC] bg-white" allow="xr-spatial-tracking; fullscreen" loading="lazy" />;
            }
            if (item.kind === 'drone_mp4' || item.kind === 'drone_hls') {
              return (
                <video key={item.id} src={item.url} poster={item.poster_url ?? undefined} controls className="w-full rounded-[24px] border border-[#E7E3DC] bg-[#111111]" />
              );
            }
            return null;
          })}
        </div>
      ) : null}

      {gallery.length > 0 ? (
        <div>
          {categories.length > 0 ? (
            <div className="mb-4 flex flex-wrap gap-2">
              <button type="button" onClick={() => setCategory('')} className={`min-h-11 rounded-full px-3 text-sm ${!category ? 'bg-[#111111] text-white' : 'border border-[#E7E3DC]'}`}>
                {t.gallery}
              </button>
              {categories.map((value) => (
                <button key={value} type="button" onClick={() => setCategory(value)} className={`min-h-11 rounded-full px-3 text-sm ${category === value ? 'bg-[#111111] text-white' : 'border border-[#E7E3DC]'}`}>
                  {value}
                </button>
              ))}
            </div>
          ) : null}
          <div className="grid gap-3 md:grid-cols-3">
            {visible.map((item, index) => (
              <button key={item.src} type="button" onClick={() => setOpen(index)} className="overflow-hidden rounded-[20px] border border-[#E7E3DC]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.src} alt={item.alt} className="h-40 w-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {open != null && visible[open] ? (
        <div className="fixed inset-0 z-[80] grid place-items-center bg-[#111111]/80 p-4" onClick={() => setOpen(null)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={visible[open].src} alt={visible[open].alt} className="max-h-[90vh] max-w-full rounded-[20px]" />
        </div>
      ) : null}
    </div>
  );
}
