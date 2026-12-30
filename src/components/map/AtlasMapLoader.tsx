'use client';

import dynamic from 'next/dynamic';

export const AtlasMap = dynamic(() => import('./AtlasMap').then((mod) => mod.AtlasMap), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-[#d9e3ea]" />
});

export const AtlasFallback = dynamic(() => import('./AtlasFallback').then((mod) => mod.AtlasFallback), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-[#d9e3ea]" />
});
