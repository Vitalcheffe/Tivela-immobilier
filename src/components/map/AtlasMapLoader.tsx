'use client';

import dynamic from 'next/dynamic';

export const AtlasMap = dynamic(() => import('./AtlasMap').then((mod) => mod.AtlasMap), {
  ssr: false,
  loading: () => <div className="grid h-full min-h-[420px] place-items-center bg-[#eef1f5] text-sm text-[#8a8f98]">…</div>
});
