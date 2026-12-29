'use client';

import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { PropertyCard } from '@/components/collection/PropertyCard';
import type { Property } from '@/lib/types';

export function FeaturedCarousel({ title, subtitle, properties }: { title: string; subtitle?: string; properties: Property[] }) {
  const ref = useRef<HTMLDivElement>(null);

  function scroll(dir: number) {
    ref.current?.scrollBy({ left: dir * 340, behavior: 'smooth' });
  }

  if (properties.length === 0) return null;

  return (
    <section className="py-12 md:py-16">
      <div className="max-w-site mx-auto px-4 md:px-6">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-2xl md:text-3xl font-bold">{title}</h2>
            {subtitle ? <p className="mt-1 text-sm text-muted">{subtitle}</p> : null}
          </div>
          <div className="hidden md:flex gap-2">
            <button type="button" onClick={() => scroll(-1)} className="w-10 h-10 rounded-full border border-line grid place-items-center hover:border-brand" aria-label="Previous">
              <ChevronLeft size={18} className="rtl:rotate-180" />
            </button>
            <button type="button" onClick={() => scroll(1)} className="w-10 h-10 rounded-full border border-line grid place-items-center hover:border-brand" aria-label="Next">
              <ChevronRight size={18} className="rtl:rotate-180" />
            </button>
          </div>
        </div>
        <div ref={ref} className="flex gap-4 overflow-x-auto no-scrollbar pb-2 snap-x">
          {properties.map((p) => (
            <div key={p.id} className="min-w-[280px] md:min-w-[320px] snap-start">
              <PropertyCard property={p} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
