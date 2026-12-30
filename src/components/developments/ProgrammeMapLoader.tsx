'use client';

import dynamic from 'next/dynamic';

export const ProgrammeMap = dynamic(() => import('./ProgrammeMap').then((mod) => mod.ProgrammeMap), {
  ssr: false,
  loading: () => <div className="grid min-h-[320px] place-items-center rounded-[24px] border border-[#E7E3DC] bg-white text-sm text-[#5C5852]">…</div>
});
