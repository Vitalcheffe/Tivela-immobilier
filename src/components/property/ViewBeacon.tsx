'use client';

import { useEffect } from 'react';

export function ViewBeacon({ slug }: { slug: string }) {
  useEffect(() => {
    void fetch('/api/listings/view', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slug })
    });
    try {
      const viewed = JSON.parse(window.localStorage.getItem('tivela-viewed') || '[]') as string[];
      window.localStorage.setItem('tivela-viewed', JSON.stringify([slug, ...viewed.filter((item) => item !== slug)].slice(0, 20)));
    } catch {
      /* ignore quota */
    }
  }, [slug]);
  return null;
}
