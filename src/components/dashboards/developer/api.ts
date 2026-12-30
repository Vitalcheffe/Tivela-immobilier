'use client';

import { useEffect, useState } from 'react';
import { DEVELOPER_PROGRAMS, mapApiProject, type DeveloperProgram } from './model';

type ProjectLoad = {
  programs: DeveloperProgram[];
  source: 'demo' | 'api';
  loading: boolean;
};

async function readJson(url: string): Promise<unknown | null> {
  try {
    const res = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!res.ok) return null;
    return (await res.json()) as unknown;
  } catch {
    return null;
  }
}

function asProjectRows(payload: unknown): Record<string, unknown>[] | null {
  if (!payload || typeof payload !== 'object') return null;
  const projects = (payload as { projects?: unknown }).projects;
  if (!Array.isArray(projects) || projects.length === 0) return null;
  return projects.filter((row): row is Record<string, unknown> => Boolean(row) && typeof row === 'object');
}

export function useDeveloperPrograms(): ProjectLoad {
  const [state, setState] = useState<ProjectLoad>({ programs: DEVELOPER_PROGRAMS, source: 'demo', loading: true });

  useEffect(() => {
    let cancelled = false;
    readJson('/api/developer/projects').then((payload) => {
      if (cancelled) return;
      const rows = asProjectRows(payload);
      const mapped = rows?.map(mapApiProject).filter((p): p is DeveloperProgram => Boolean(p)) ?? [];
      if (mapped.length) {
        const merged = [...mapped];
        for (const demo of DEVELOPER_PROGRAMS) {
          if (!merged.some((p) => p.slug === demo.slug)) merged.push(demo);
        }
        setState({ programs: merged, source: 'api', loading: false });
      } else {
        setState({ programs: DEVELOPER_PROGRAMS, source: 'demo', loading: false });
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}
