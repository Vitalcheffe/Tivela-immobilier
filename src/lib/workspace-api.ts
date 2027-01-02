'use client';

import { useEffect, useState } from 'react';
import { getBrowserSupabase, isBrowserSupabaseConfigured } from '@/components/auth/supabase-browser';
import { getBrowserSupabase as getRealtimeClient } from '@/lib/supabase/client';

export type WorkspaceAuthState = 'checking' | 'authenticated' | 'signed-out';
export type WorkspaceErrorCode = 'unauthorized' | 'forbidden' | 'not_found' | 'server_error' | 'network' | null;

export interface LoadState<T, M = null> {
  data: T;
  loading: boolean;
  error: WorkspaceErrorCode;
  auth: WorkspaceAuthState;
  meta: M | null;
  refetch?: () => void;
}

export type TeamSeatRole = 'owner' | 'manager' | 'agent' | 'assistant';

export interface TeamMember {
  id: string;
  name: string;
  initials: string;
  email: string;
  role: TeamSeatRole;
  market: 'MA' | 'AE' | 'both';
  active: boolean;
  /** Statistiques réelles de l'agent sur les leads de l'agence (null si aucune). */
  stats?: {
    openLeads: number;
    totalLeads: number;
    wonLeads: number;
    conversionPct: number | null;
    medianResponseHours: number | null;
    overdueCount: number;
  } | null;
}

export interface WorkspacePitch {
  id: string;
  listingId: string;
  sellerId: string;
  agencyId: string | null;
  commissionPct: number;
  exclusivityDays: number;
  message: string;
  status: 'pending' | 'shortlisted' | 'accepted' | 'rejected';
  createdAt: string;
  sellerContactMasked: { phone: string | null; email: string | null; address: string | null };
}

export interface DeveloperProject {
  id: string;
  name: string;
  zone: string | null;
  city: string | null;
  country: 'MA' | 'AE' | null;
  unitsTotal: number;
  unitsSold: number;
  priceFrom: number | null;
  currency: 'MAD' | 'AED' | null;
  delivery: string | null;
}

export interface WorkspaceLead {
  id: string;
  createdAt: string;
  name: string | null;
  phoneMasked: string | null;
  emailMasked: string | null;
  budget: number | null;
  currency: 'MAD' | 'AED' | null;
  profile: string | null;
  interest: string | null;
  interestProperty: string | null;
  source: string;
  language: string;
  leadScore: number;
  scoreBand?: 'hot' | 'warm' | 'cold' | null;
  scoreReason?: string | null;
  suggestedReply?: string | null;
  status: 'new' | 'contacted' | 'qualified' | 'visit' | 'offer' | 'won' | 'lost' | 'closed';
  assignedUserId?: string | null;
  notes?: string | null;
}

export interface WorkspaceMandate {
  id: string;
  ownerRef: string;
  city: string;
  propertyType: string;
  targetPrice: number;
  status: 'open' | 'matched' | 'closed';
  createdAt: string;
  pitchesIn: number;
  verified: boolean;
}

export interface TeamMeta {
  maxSeats: number;
  agencyName: string | null;
}

/**
 * Session Supabase navigateur → jeton Bearer pour les routes /api/workspace/*.
 * Retourne null hors navigateur ou sans session : l'appel part alors sans
 * Authorization et l'API répond 401 (jamais de données de démo en repli).
 */
export async function getWorkspaceAccessToken(): Promise<string | null> {
  if (typeof window === 'undefined') return null;
  if (!isBrowserSupabaseConfigured()) return null;
  const client = getBrowserSupabase();
  if (!client) return null;
  try {
    const { data } = await client.auth.getSession();
    return data.session?.access_token ?? null;
  } catch {
    return null;
  }
}

/**
 * Fetch authentifié : injecte l'access_token Supabase en Authorization: Bearer.
 * À utiliser pour tous les appels GET/POST/PATCH/DELETE vers /api/workspace/*.
 */
export async function authedFetch(url: string, init?: RequestInit): Promise<Response | null> {
  const token = await getWorkspaceAccessToken();
  if (!token) return null;
  const headers = new Headers(init?.headers);
  headers.set('Accept', 'application/json');
  if (init?.body) headers.set('Content-Type', 'application/json');
  headers.set('Authorization', `Bearer ${token}`);
  try {
    return await fetch(url, { ...init, headers, cache: 'no-store' });
  } catch {
    return null;
  }
}

function errorCode(status: number): WorkspaceErrorCode {
  if (status === 401) return 'unauthorized';
  if (status === 403) return 'forbidden';
  if (status === 404) return 'not_found';
  return 'server_error';
}

async function readJson(res: Response | null): Promise<unknown | null> {
  if (!res || !res.ok) return null;
  try {
    return await res.json();
  } catch {
    return null;
  }
}

function rowsOf(payload: unknown, keys: string[]): Array<Record<string, unknown>> | null {
  if (Array.isArray(payload)) return payload as Array<Record<string, unknown>>;
  if (payload && typeof payload === 'object') {
    for (const key of keys) {
      const value = (payload as Record<string, unknown>)[key];
      if (Array.isArray(value)) return value as Array<Record<string, unknown>>;
    }
  }
  return null;
}

export function mapSeatRow(row: Record<string, unknown>, index: number): TeamMember {
  const email = String(row.email ?? '');
  const name = String(row.name ?? row.full_name ?? email.split('@')[0] ?? `siège ${index + 1}`);
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
  const roleRaw = String(row.seat_role ?? row.role ?? 'agent');
  const role: TeamSeatRole =
    roleRaw === 'owner' || roleRaw === 'manager' || roleRaw === 'assistant' ? roleRaw : 'agent';
  const status = String(row.status ?? 'active');
  const rawStats = row.stats;
  const stats =
    rawStats && typeof rawStats === 'object'
      ? {
          openLeads: Number((rawStats as Record<string, unknown>).openLeads ?? 0) || 0,
          totalLeads: Number((rawStats as Record<string, unknown>).totalLeads ?? 0) || 0,
          wonLeads: Number((rawStats as Record<string, unknown>).wonLeads ?? 0) || 0,
          conversionPct:
            (rawStats as Record<string, unknown>).conversionPct == null
              ? null
              : Number((rawStats as Record<string, unknown>).conversionPct) || 0,
          medianResponseHours:
            (rawStats as Record<string, unknown>).medianResponseHours == null
              ? null
              : Number((rawStats as Record<string, unknown>).medianResponseHours) || 0,
          overdueCount: Number((rawStats as Record<string, unknown>).overdueCount ?? 0) || 0
        }
      : null;
  return {
    id: String(row.id ?? `seat-${index}`),
    name,
    initials: initials || 'TV',
    email,
    role,
    market: 'both',
    active: status === 'active' || status === 'invited',
    stats
  };
}

function mapPitchRow(row: Record<string, unknown>): WorkspacePitch {
  const contact = (row.seller_contact ?? {}) as Record<string, unknown>;
  return {
    id: String(row.id ?? ''),
    listingId: String(row.listing_id ?? ''),
    sellerId: String(row.seller_id ?? ''),
    agencyId: (row.agency_id as string | null) ?? null,
    commissionPct: Number(row.commission_pct ?? 0),
    exclusivityDays: Number(row.exclusivity_days ?? 0),
    message: String(row.pitch_message ?? ''),
    status: (String(row.status ?? 'pending') as WorkspacePitch['status']),
    createdAt: String(row.created_at ?? ''),
    sellerContactMasked: {
      phone: (contact.phone as string | null) ?? null,
      email: (contact.email as string | null) ?? null,
      address: (contact.address as string | null) ?? null
    }
  };
}

function mapLeadRow(row: Record<string, unknown>): WorkspaceLead {
  const currency = String(row.currency ?? '');
  return {
    id: String(row.id ?? ''),
    createdAt: String(row.created_at ?? ''),
    name: (row.name as string | null) ?? null,
    phoneMasked: (row.phone_masked as string | null) ?? null,
    assignedUserId: (row.assigned_user_id as string | null) ?? null,
    emailMasked: (row.email_masked as string | null) ?? null,
    budget: row.budget === null || row.budget === undefined ? null : Number(row.budget),
    currency: currency === 'MAD' || currency === 'AED' ? (currency as 'MAD' | 'AED') : null,
    profile: (row.profile as string | null) ?? null,
    interest: (row.interest as string | null) ?? null,
    interestProperty: (row.interest_property as string | null) ?? null,
    source: String(row.source ?? ''),
    language: String(row.language ?? 'fr'),
    leadScore: Number(row.lead_score ?? 0),
    scoreBand: row.score_band === 'hot' || row.score_band === 'warm' || row.score_band === 'cold' ? row.score_band : null,
    scoreReason: (row.score_reason as string | null) ?? null,
    suggestedReply: (row.suggested_reply as string | null) ?? null,
    status: (String(row.status ?? 'new') as WorkspaceLead['status']),
    notes: (row.notes as string | null) ?? null
  };
}

function mapMandateRow(row: Record<string, unknown>): WorkspaceMandate {
  return {
    id: String(row.id ?? ''),
    ownerRef: String(row.owner_ref ?? ''),
    city: String(row.city ?? ''),
    propertyType: String(row.property_type ?? ''),
    targetPrice: Number(row.target_price ?? 0),
    status: (String(row.status ?? 'open') as WorkspaceMandate['status']),
    createdAt: String(row.created_at ?? ''),
    pitchesIn: Number(row.pitches_in ?? 0),
    verified: Boolean(row.verified)
  };
}

function mapProjectRow(row: Record<string, unknown>): DeveloperProject {
  const country = String(row.country ?? '');
  const priceMad = row.price_from_mad === null || row.price_from_mad === undefined ? null : Number(row.price_from_mad);
  const priceAed = row.price_from_aed === null || row.price_from_aed === undefined ? null : Number(row.price_from_aed);
  const unitsTotal = Number(row.units_total ?? 0);
  return {
    id: String(row.id ?? ''),
    name: String(row.title ?? row.name ?? ''),
    zone: (row.zone as string | null) ?? null,
    city: (row.city as string | null) ?? null,
    country: country === 'MA' || country === 'AE' ? (country as 'MA' | 'AE') : null,
    unitsTotal,
    unitsSold: Math.max(0, unitsTotal - Number(row.units_available ?? 0)),
    priceFrom: priceMad ?? priceAed,
    currency: priceMad !== null ? 'MAD' : priceAed !== null ? 'AED' : null,
    delivery: (row.delivery_quarter as string | null) ?? null
  };
}

function useWorkspaceResource<T, M = null>(
  url: string,
  mapper: (row: Record<string, unknown>, index: number) => T,
  rowKeys: string[],
  metaOf?: (payload: unknown) => M
): LoadState<T[], M> {
  const [state, setState] = useState<LoadState<T[], M>>({
    data: [],
    loading: true,
    error: null,
    auth: 'checking',
    meta: null
  });
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let cleanupChannel: (() => void) | undefined;
    (async () => {
      if (!isBrowserSupabaseConfigured()) {
        if (!cancelled) setState({ data: [], loading: false, error: null, auth: 'signed-out', meta: null });
        return;
      }
      const token = await getWorkspaceAccessToken();
      if (!token) {
        if (!cancelled) setState({ data: [], loading: false, error: null, auth: 'signed-out', meta: null });
        return;
      }
      const res = await authedFetch(url);
      if (cancelled) return;
      if (!res) {
        setState({ data: [], loading: false, error: 'network', auth: 'authenticated', meta: null });
        return;
      }
      if (res.status === 401) {
        setState({ data: [], loading: false, error: 'unauthorized', auth: 'signed-out', meta: null });
        return;
      }
      if (!res.ok) {
        setState({ data: [], loading: false, error: errorCode(res.status), auth: 'authenticated', meta: null });
        return;
      }
      const payload = await readJson(res);
      const rows = rowsOf(payload, rowKeys) ?? [];
      setState({
        data: rows.map(mapper),
        loading: false,
        error: null,
        auth: 'authenticated',
        meta: metaOf ? metaOf(payload) : null
      });
      const client = getRealtimeClient();
      if (!client || cancelled) return;
      const table = url.includes('/leads')
        ? 'leads'
        : url.includes('/mandates')
          ? 'seller_mandates'
          : url.includes('/pitches')
            ? 'mandate_pitches'
            : url.includes('/team')
              ? 'agency_seats'
              : 'leads';
      const channel = client
        .channel(`workspace-${url}-${crypto.randomUUID()}`)
        .on('postgres_changes', { event: '*', schema: 'public', table }, () => {
          if (!cancelled) setReload((n) => n + 1);
        })
        .subscribe();
      cleanupChannel = () => {
        void client.removeChannel(channel);
      };
    })();
    return () => {
      cancelled = true;
      cleanupChannel?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, reload]);

  return { ...state, refetch: () => setReload((n) => n + 1) };
}

export function useWorkspaceTeam(): LoadState<TeamMember[], TeamMeta> {
  return useWorkspaceResource<TeamMember, TeamMeta>(
    '/api/workspace/team',
    mapSeatRow,
    ['seats', 'members', 'data'],
    (payload) => {
      const body = payload as { agency?: { max_seats?: number; name?: string }; max_seats?: number };
      return {
        maxSeats: Number(body?.agency?.max_seats ?? body?.max_seats ?? 0) || 0,
        agencyName: (body?.agency?.name as string | null) ?? null
      };
    }
  );
}

export function useWorkspacePitches(): LoadState<WorkspacePitch[]> {
  return useWorkspaceResource<WorkspacePitch>(
    '/api/workspace/pitches',
    (row) => mapPitchRow(row),
    ['pitches', 'data']
  );
}

export function useWorkspaceLeads(): LoadState<WorkspaceLead[]> {
  return useWorkspaceResource<WorkspaceLead>('/api/workspace/leads', mapLeadRow, ['leads', 'data']);
}

export function useWorkspaceMandates(): LoadState<WorkspaceMandate[]> {
  return useWorkspaceResource<WorkspaceMandate>('/api/workspace/mandates', mapMandateRow, ['mandates', 'data']);
}

export function useDeveloperProjects(): LoadState<DeveloperProject[]> {
  return useWorkspaceResource<DeveloperProject>('/api/developer/projects', mapProjectRow, ['projects', 'data']);
}
