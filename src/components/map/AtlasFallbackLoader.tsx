'use client';

import dynamic from 'next/dynamic';

export const AtlasFallback = dynamic(() => import('./AtlasFallback').then((mod) => mod.AtlasFallback), {
  ssr: false,
  loading: () => <div className="grid h-full min-h-[420px] place-items-center bg-[#eef1f5] text-sm text-[#5c6370]">…</div>
});
