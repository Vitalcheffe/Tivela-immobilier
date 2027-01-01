'use client';

import dynamic from 'next/dynamic';

const LandingMapStop = dynamic(() => import('./LandingMapStop').then((mod) => mod.LandingMapStop), {
  ssr: false,
  loading: () => <div className="grid h-[280px] place-items-center rounded-[20px] border border-[#E7E3DC] bg-white text-sm text-[#5C5852]">…</div>
});

export function LandingMapLoader(props: { lat: number; lng: number; label: string }) {
  return <LandingMapStop {...props} />;
}
