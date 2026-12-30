'use client';

import { useEffect, useState } from 'react';
import { getBrowserSupabase } from '@/components/auth/supabase-browser';
import { mapApiPitch, mapApiSignal, type OwnerPitch, type OwnerSignal, type PitchDecision } from './model';

export interface PitchLoad {
  pitches: OwnerPitch[];
  loading: boolean;
}

export interface SignalLoad {
  signals: OwnerSignal[];
  loading: boolean;
}

/** Session live : sans jeton, l'API répond 401 et l'espace reste vide (jamais de démo). */
async function authHeaders(): Promise<Record<string, string>> {
  const supabase = getBrowserSupabase();
  if (!supabase) return {};
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function readJson(url: string, init?: RequestInit): Promise<unknown | null> {
  try {
    const res = await fetch(url, { ...init, headers: { Accept: 'application/json', ...(init?.headers ?? {}) } });
    if (!res.ok) return null;
    return (await res.json()) as unknown;
  } catch {
    return null;
  }
}

function asRows(payload: unknown, key: string): Record<string, unknown>[] {
  if (!payload || typeof payload !== 'object') return [];
  const rows = (payload as Record<string, unknown>)[key];
  if (!Array.isArray(rows)) return [];
  return rows.filter((row): row is Record<string, unknown> => Boolean(row) && typeof row === 'object');
}

export function useOwnerPitches(): PitchLoad {
  const [state, setState] = useState<PitchLoad>({ pitches: [], loading: true });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const headers = await authHeaders();
      const payload = await readJson('/api/workspace/pitches', { headers });
      if (cancelled) return;
      const mapped = asRows(payload, 'pitches')
        .map((row) => mapApiPitch(row))
        .filter((p): p is OwnerPitch => p !== null);
      setState({ pitches: mapped, loading: false });
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}

export function useOwnerSignals(): SignalLoad {
  const [state, setState] = useState<SignalLoad>({ signals: [], loading: true });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const headers = await authHeaders();
      const payload = await readJson('/api/workspace/owner-signals', { headers });
      if (cancelled) return;
      const mapped = asRows(payload, 'signals')
        .map((row) => mapApiSignal(row))
        .filter((s): s is OwnerSignal => s !== null);
      setState({ signals: mapped, loading: false });
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}

export async function acceptOwnerPitch(id: string): Promise<boolean> {
  const headers = await authHeaders();
  const payload = await readJson('/api/workspace/pitches', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify({ id, status: 'accepted' })
  });
  return Boolean(payload && typeof payload === 'object' && (payload as { ok?: boolean }).ok);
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
