'use client';

import dynamic from 'next/dynamic';

export const ProgrammeHubMapLoader = dynamic(() => import('./ProgrammeHubMap').then((mod) => mod.ProgrammeHubMap), {
  ssr: false,
  loading: () => <div className="grid min-h-[360px] place-items-center rounded-[24px] border border-[#E7E3DC] bg-white text-sm text-[#5C5852]">…</div>
});
