'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';

const TivelaAdvisor = dynamic(() => import('@/components/advisor/TivelaAdvisor').then((mod) => mod.TivelaAdvisor), {
  ssr: false
});
const MetaPixel = dynamic(() => import('@/components/analytics/MetaPixel').then((mod) => mod.MetaPixel), {
  ssr: false
});

export function DeferredChrome() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const start = () => setReady(true);
    const idle = window.requestIdleCallback
      ? window.requestIdleCallback(start, { timeout: 4000 })
      : window.setTimeout(start, 2500);
    const onInteract = () => setReady(true);
    window.addEventListener('pointerdown', onInteract, { once: true, passive: true });
    window.addEventListener('keydown', onInteract, { once: true });
    return () => {
      if (window.cancelIdleCallback && typeof idle === 'number') window.cancelIdleCallback(idle);
      else window.clearTimeout(idle as number);
      window.removeEventListener('pointerdown', onInteract);
      window.removeEventListener('keydown', onInteract);
    };
  }, []);

  if (!ready) return null;
  return (
    <>
      <TivelaAdvisor />
      <MetaPixel />
    </>
  );
}
