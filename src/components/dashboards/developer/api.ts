'use client';

import { useEffect, useState } from 'react';
import { authedFetch } from '@/lib/workspace-api';
import { mapApiProject, type DeveloperProgram, type OffPlanUnit, type UnitStatus } from './model';

type ProjectLoad = {
  programs: DeveloperProgram[];
  units: OffPlanUnit[];
  raw: Array<{ id: string; slug: string; units: unknown }>;
  source: 'api';
  loading: boolean;
  refetch: () => void;
};

function asRows(payload: unknown): Record<string, unknown>[] {
  if (!payload || typeof payload !== 'object') return [];
  const programmes = (payload as { programmes?: unknown; projects?: unknown }).programmes
    ?? (payload as { projects?: unknown }).projects;
  if (!Array.isArray(programmes)) return [];
  return programmes.filter((row): row is Record<string, unknown> => Boolean(row) && typeof row === 'object');
}

function asStatus(value: unknown): UnitStatus {
  if (value === 'optionne' || value === 'reserve' || value === 'vendu' || value === 'disponible') return value;
  return 'disponible';
}

export function unitsFromProgramme(row: Record<string, unknown>): OffPlanUnit[] {
  const programId = String(row.slug ?? row.id ?? '');
  const units = Array.isArray(row.units) ? row.units : [];
  return units.flatMap((item, index) => {
    if (!item || typeof item !== 'object') return [];
    const unit = item as Record<string, unknown>;
    const bedrooms = Number(unit.bedrooms ?? 0);
    return [{
      id: `${programId}-${String(unit.label ?? index)}`,
      code: String(unit.label ?? `L${index + 1}`),
      programId,
      phase: String(unit.phase ?? 'A'),
      typology: bedrooms >= 3 ? '3br' : bedrooms === 2 ? '2br' : 'villa',
      bedrooms,
      surfaceSqm: Number(unit.surface ?? unit.surfaceSqm ?? 0),
      priceNative: Number(unit.price ?? unit.priceNative ?? 0),
      status: asStatus(unit.status)
    } satisfies OffPlanUnit];
  });
}

export function useDeveloperPrograms(): ProjectLoad {
  const [tick, setTick] = useState(0);
  const [state, setState] = useState<Omit<ProjectLoad, 'refetch'>>({
    programs: [],
    units: [],
    raw: [],
    source: 'api',
    loading: true
  });

  useEffect(() => {
    let cancelled = false;
    void authedFetch('/api/workspace/programmes').then(async (res) => {
      if (cancelled) return;
      if (!res?.ok) {
        setState({ programs: [], units: [], raw: [], source: 'api', loading: false });
        return;
      }
      const payload = await res.json();
      const rows = asRows(payload);
      const programs = rows.map(mapApiProject).filter((item): item is DeveloperProgram => Boolean(item));
      const units = rows.flatMap(unitsFromProgramme);
      setState({
        programs,
        units,
        raw: rows.map((row) => ({ id: String(row.id ?? ''), slug: String(row.slug ?? ''), units: row.units })),
        source: 'api',
        loading: false
      });
    });
    return () => {
      cancelled = true;
    };
  }, [tick]);

  return { ...state, refetch: () => setTick((n) => n + 1) };
}
