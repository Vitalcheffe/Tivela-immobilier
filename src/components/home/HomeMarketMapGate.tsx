'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import type { ZoneMedian } from '@/lib/data';

const HomeMarketMap = dynamic(() => import('@/components/home/HomeMarketMap').then((mod) => mod.HomeMarketMap), {
  ssr: false,
  loading: () => <div className="h-[520px] border-y border-[#E7E3DC] bg-white" />
});

export function HomeMarketMapGate({ zones }: { zones: ZoneMedian[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setReady(true);
      },
      { rootMargin: '240px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return <div ref={ref}>{ready ? <HomeMarketMap zones={zones} /> : <div className="h-[520px] border-y border-[#E7E3DC] bg-white" />}</div>;
}
