'use client';

import { getWorkspaceAccessToken } from '@/lib/workspace-api';

export async function immersiveDeskFetch(url: string, init?: RequestInit): Promise<Response | null> {
  const token = await getWorkspaceAccessToken();
  const headers = new Headers(init?.headers);
  headers.set('Accept', 'application/json');
  if (token) headers.set('Authorization', `Bearer ${token}`);
  if (init?.body && !(init.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  try {
    return await fetch(url, { ...init, headers, cache: 'no-store' });
  } catch {
    return null;
  }
}
