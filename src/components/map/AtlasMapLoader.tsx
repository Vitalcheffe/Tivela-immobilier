'use client';

import dynamic from 'next/dynamic';
import { AtlasSkeleton } from './AtlasSkeleton';

export const AtlasMap = dynamic(() => import('./AtlasMap').then((mod) => mod.AtlasMap), {
  ssr: false,
  loading: () => <AtlasSkeleton variant="map" />
});
