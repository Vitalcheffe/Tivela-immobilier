'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { getMetaPixelId, trackMetaPageView } from '@/lib/meta/pixel';

const SCRIPT_ID = 'tivela-meta-pixel';

function loadMetaPixel(pixelId: string) {
  if (typeof window === 'undefined' || window.fbq) return;

  const fbq = function (...args: unknown[]) {
    if (fbq.callMethod) {
      fbq.callMethod(...args);
    } else {
      fbq.queue.push(args);
    }
  } as NonNullable<Window['fbq']> & { queue: unknown[]; loaded: boolean; version: string; callMethod?: (...args: unknown[]) => void };

  fbq.queue = [];
  fbq.loaded = true;
  fbq.version = '2.0';
  window.fbq = fbq;
  window._fbq = fbq;

  if (!document.getElementById(SCRIPT_ID)) {
    const script = document.createElement('script');
    script.id = SCRIPT_ID;
    script.async = true;
    script.src = 'https://connect.facebook.net/en_US/fbevents.js';
    document.head.appendChild(script);
  }

  window.fbq('init', pixelId);
}

export function MetaPixel() {
  const pathname = usePathname();
  const pixelId = getMetaPixelId();
  const lastPath = useRef<string | null>(null);

  useEffect(() => {
    if (!pixelId) return;
    loadMetaPixel(pixelId);
  }, [pixelId]);

  useEffect(() => {
    if (!pixelId || !pathname) return;
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    trackMetaPageView(pathname);
  }, [pathname, pixelId]);

  return null;
}
