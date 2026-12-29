'use client';

import { useEffect, useState } from 'react';
import {
  DEMO_PITCHES,
  DEMO_PROJECTS,
  DEMO_TEAM,
  type DeveloperProject,
  type TeamMember,
  type WorkspacePitch
} from '@/lib/workspace-demo';

type LoadState<T> = {
  data: T;
  source: 'demo' | 'api';
  loading: boolean;
};

async function readJson<T>(url: string): Promise<T | null> {
  try {
    const res = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

function asArray<T>(payload: unknown, keys: string[]): T[] | null {
  if (Array.isArray(payload)) return payload as T[];
  if (payload && typeof payload === 'object') {
    for (const key of keys) {
      const value = (payload as Record<string, unknown>)[key];
      if (Array.isArray(value)) return value as T[];
    }
  }
  return null;
}

export function useWorkspaceTeam(): LoadState<TeamMember[]> {
  const [state, setState] = useState<LoadState<TeamMember[]>>({ data: DEMO_TEAM, source: 'demo', loading: true });

  useEffect(() => {
    let cancelled = false;
    readJson<unknown>('/api/workspace/team').then((payload) => {
      if (cancelled) return;
      const rows = asArray<TeamMember>(payload, ['members', 'team', 'data']);
      if (rows?.length) setState({ data: rows, source: 'api', loading: false });
      else setState({ data: DEMO_TEAM, source: 'demo', loading: false });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}

export function useWorkspacePitches(): LoadState<WorkspacePitch[]> {
  const [state, setState] = useState<LoadState<WorkspacePitch[]>>({ data: DEMO_PITCHES, source: 'demo', loading: true });

  useEffect(() => {
    let cancelled = false;
    readJson<unknown>('/api/workspace/pitches').then((payload) => {
      if (cancelled) return;
      const rows = asArray<WorkspacePitch>(payload, ['pitches', 'data']);
      if (rows?.length) setState({ data: rows, source: 'api', loading: false });
      else setState({ data: DEMO_PITCHES, source: 'demo', loading: false });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}

export function useDeveloperProjects(): LoadState<DeveloperProject[]> {
  const [state, setState] = useState<LoadState<DeveloperProject[]>>({
    data: DEMO_PROJECTS,
    source: 'demo',
    loading: true
  });

  useEffect(() => {
    let cancelled = false;
    readJson<unknown>('/api/developer/projects').then((payload) => {
      if (cancelled) return;
      const rows = asArray<DeveloperProject>(payload, ['projects', 'data']);
      if (rows?.length) setState({ data: rows, source: 'api', loading: false });
      else setState({ data: DEMO_PROJECTS, source: 'demo', loading: false });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}
