'use client';

/**
 * Dashboard promoteur — adaptateur de données 100 % réel.
 * Tous les appels passent par src/lib/workspace-api.ts (jeton Bearer Supabase).
 * 401 / pas de session → listes vides + état honnête affiché par les composants.
 * ZÉRO repli sur un catalogue local : si l'API ne renvoie rien, il n'y a rien.
 */

import { useEffect, useState } from 'react';
import {
  authedFetch,
  useDeveloperProjects,
  type LoadState,
  type WorkspaceAuthState,
  type WorkspaceErrorCode
} from '@/lib/workspace-api';
import { leadIntent, type DeveloperProgram, type InvestorLead } from './model';

export type DeveloperProgramsState = LoadState<DeveloperProgram[]>;

/** Programmes réels du promoteur (table developer_projects, is_demo exclu côté API). */
export function useDeveloperPrograms(): DeveloperProgramsState {
  return useDeveloperProjects();
}

export interface DeveloperLeadsState {
  leads: InvestorLead[];
  loading: boolean;
  error: WorkspaceErrorCode;
  auth: WorkspaceAuthState;
  refetch: () => void;
}

type LeadRow = {
  id?: unknown;
  created_at?: unknown;
  name?: unknown;
  phone_masked?: unknown;
  email_masked?: unknown;
  budget?: unknown;
  currency?: unknown;
  profile?: unknown;
  interest?: unknown;
  interest_property?: unknown;
  source?: unknown;
  lead_score?: unknown;
  status?: unknown;
};

function initialsOf(name: string | null): string | null {
  if (!name) return null;
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
  return initials || null;
}

function mapLeadRow(row: LeadRow): InvestorLead {
  const currency = typeof row.currency === 'string' && ['MAD', 'AED', 'EUR', 'USD'].includes(row.currency)
    ? (row.currency as InvestorLead['currency'])
    : null;
  const lead: InvestorLead = {
    id: String(row.id ?? ''),
    createdAt: String(row.created_at ?? ''),
    name: (row.name as string | null) ?? null,
    initials: null,
    budgetNative: row.budget === null || row.budget === undefined ? null : Number(row.budget),
    currency,
    profile: (row.profile as string | null) ?? null,
    source: String(row.source ?? ''),
    phoneMasked: (row.phone_masked as string | null) ?? null,
    emailMasked: (row.email_masked as string | null) ?? null,
    interest: (row.interest as string | null) ?? null,
    interestProperty: (row.interest_property as string | null) ?? null,
    intent: null,
    leadScore: Number(row.lead_score ?? 0),
    status: String(row.status ?? 'new')
  };
  lead.initials = initialsOf(lead.name);
  lead.intent = leadIntent(lead);
  return lead;
}

/** Leads réels du promoteur : source brochure/simulateur, interest_property = slug d'un de ses programmes. */
export function useDeveloperLeads(): DeveloperLeadsState {
  const [leads, setLeads] = useState<InvestorLead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<WorkspaceErrorCode>(null);
  const [auth, setAuth] = useState<WorkspaceAuthState>('checking');
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const res = await authedFetch('/api/workspace/developer-leads');
      if (cancelled) return;
      if (!res) {
        setLeads([]);
        setLoading(false);
        setError('network');
        setAuth('authenticated');
        return;
      }
      if (res.status === 401) {
        setLeads([]);
        setLoading(false);
        setError('unauthorized');
        setAuth('signed-out');
        return;
      }
      if (!res.ok) {
        setLeads([]);
        setLoading(false);
        setError(res.status === 403 ? 'forbidden' : res.status === 404 ? 'not_found' : 'server_error');
        setAuth('authenticated');
        return;
      }
      let payload: unknown = null;
      try {
        payload = await res.json();
      } catch {
        payload = null;
      }
      const rows =
        payload && typeof payload === 'object' && Array.isArray((payload as { leads?: unknown }).leads)
          ? ((payload as { leads: unknown[] }).leads as LeadRow[])
          : [];
      setLeads(rows.map(mapLeadRow));
      setLoading(false);
      setError(null);
      setAuth('authenticated');
    })();
    return () => {
      cancelled = true;
    };
  }, [reload]);

  return { leads, loading, error, auth, refetch: () => setReload((n) => n + 1) };
}
