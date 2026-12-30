'use client';

import dynamic from 'next/dynamic';
import { AtlasSkeleton } from './AtlasSkeleton';

export const AtlasFallback = dynamic(() => import('./AtlasFallback').then((mod) => mod.AtlasFallback), {
  ssr: false,
  loading: () => <AtlasSkeleton variant="map" />
});
