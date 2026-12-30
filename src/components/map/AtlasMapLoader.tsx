'use client';

import dynamic from 'next/dynamic';

export const AtlasMap = dynamic(() => import('./AtlasMap').then((mod) => mod.AtlasMap), {
  ssr: false,
  loading: () => <div className="h-full min-h-[420px] animate-pulse rounded-[28px] bg-[#E7E3DC]/60" />
});

export const AtlasFallback = dynamic(() => import('./AtlasFallback').then((mod) => mod.AtlasFallback), {
  ssr: false,
  loading: () => <div className="h-full min-h-[420px] animate-pulse rounded-[28px] bg-[#E7E3DC]/60" />
});
