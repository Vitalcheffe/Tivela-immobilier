'use client';

import dynamic from 'next/dynamic';

const TivelaAdvisor = dynamic(() => import('@/components/advisor/TivelaAdvisor').then((mod) => mod.TivelaAdvisor), {
  ssr: false
});
const MetaPixel = dynamic(() => import('@/components/analytics/MetaPixel').then((mod) => mod.MetaPixel), {
  ssr: false
});

export function DeferredChrome() {
  return (
    <>
      <TivelaAdvisor />
      <MetaPixel />
    </>
  );
}
