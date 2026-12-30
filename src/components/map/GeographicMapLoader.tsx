'use client';

import dynamic from 'next/dynamic';

export const GeographicMap = dynamic(() => import('./GeographicMap').then((mod) => mod.GeographicMap), {
  ssr: false,
  loading: () => (
    <div className="grid h-full min-h-[420px] place-items-center bg-[#FAF9F6] text-sm text-[#5C5852]">…</div>
  )
});
