'use client';

import { authedFetch } from '@/lib/workspace-api';

export async function catalogFetch(path: string, init?: RequestInit, admin = false) {
  if (admin) {
    return fetch(path, { ...init, headers: { ...(init?.headers || {}), 'Content-Type': init?.body instanceof FormData ? undefined : 'application/json' } as HeadersInit });
  }
  return authedFetch(path, init);
}

export async function uploadCatalogFile(file: File, kind: 'brochure' | 'import', admin = false) {
  const signPath = admin ? '/api/admin/catalog/sign' : '/api/workspace/catalog/sign';
  const signRes = admin
    ? await fetch(signPath, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind, filename: file.name, bytes: file.size }) })
    : await authedFetch(signPath, { method: 'POST', body: JSON.stringify({ kind, filename: file.name, bytes: file.size }) });
  if (!signRes?.ok) throw new Error('sign_failed');
  const signed = await signRes.json();
  const fallbackType = kind === 'brochure'
    ? 'application/pdf'
    : file.name.toLowerCase().endsWith('.xlsx')
      ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      : 'text/csv';
  const put = await fetch(signed.signedUrl, {
    method: 'PUT',
    headers: {
      'Content-Type': file.type || fallbackType,
      'x-upsert': 'false'
    },
    body: file
  });
  if (!put.ok) throw new Error('upload_failed');
  return signed.path as string;
}
