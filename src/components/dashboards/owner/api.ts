'use client';

import { useEffect, useState } from 'react';
import { OWNER_PITCHES, mapApiPitch, type OwnerPitch, type PitchDecision } from './model';

type PitchLoad = {
  pitches: OwnerPitch[];
  source: 'demo' | 'api';
  loading: boolean;
};

async function readJson(url: string, init?: RequestInit): Promise<unknown | null> {
  try {
    const res = await fetch(url, { ...init, headers: { Accept: 'application/json', ...(init?.headers ?? {}) } });
    if (!res.ok) return null;
    return (await res.json()) as unknown;
  } catch {
    return null;
  }
}

function asPitchRows(payload: unknown): Record<string, unknown>[] | null {
  if (!payload || typeof payload !== 'object') return null;
  const pitches = (payload as { pitches?: unknown }).pitches;
  if (!Array.isArray(pitches) || pitches.length === 0) return null;
  return pitches.filter((row): row is Record<string, unknown> => Boolean(row) && typeof row === 'object');
}

export function useOwnerPitches(): PitchLoad {
  const [state, setState] = useState<PitchLoad>({ pitches: OWNER_PITCHES, source: 'demo', loading: true });

  useEffect(() => {
    let cancelled = false;
    readJson('/api/workspace/pitches').then((payload) => {
      if (cancelled) return;
      const rows = asPitchRows(payload);
      const mapped = rows?.map((row, i) => mapApiPitch(row, i)).filter((p): p is OwnerPitch => Boolean(p)) ?? [];
      if (mapped.length) setState({ pitches: mapped, source: 'api', loading: false });
      else setState({ pitches: OWNER_PITCHES, source: 'demo', loading: false });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}

export async function acceptOwnerPitch(id: string): Promise<'api' | 'local'> {
  const payload = await readJson('/api/workspace/pitches', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, status: 'accepted' })
  });
  if (payload && typeof payload === 'object' && (payload as { ok?: boolean }).ok) return 'api';
  return 'local';
}

export function persistPitchDecision(id: string, decision: PitchDecision) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem('tivela-owner-pitch', JSON.stringify({ id, decision }));
}

export function readPitchDecision(): { id: string; decision: PitchDecision } | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem('tivela-owner-pitch');
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { id?: string; decision?: PitchDecision };
    if (!parsed.id || !parsed.decision) return null;
    return { id: parsed.id, decision: parsed.decision };
  } catch {
    return null;
  }
}
