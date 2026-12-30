'use client';

import { useEffect } from 'react';

export function ViewBeacon({ slug }: { slug: string }) {
  useEffect(() => {
    void fetch('/api/listings/view', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ slug })
    });
  }, [slug]);
  return null;
}
