import { randomUUID } from 'crypto';
import { getSupabaseAdmin, isSupabaseConfigured } from './data';
import {
  canInviteSeat,
  canViewSellerContact,
  maskContactInfo,
  type PitchStatus,
  type PlanTier,
  type ProjectStatus,
  type SeatRole,
  type SeatStatus,
  type TivelaRole
} from './rbac';

export interface RbacActor {
  userId: string;
  role: TivelaRole;
  agencyId: string | null;
  email: string | null;
  mode: 'live' | 'demo';
}

export interface AgencyRecord {
  id: string;
  name: string;
  slug: string;
  city: string;
  country: 'MA' | 'AE';
  license_number: string | null;
  plan_tier: PlanTier;
  max_seats: number;
  verified: boolean;
  owner_id: string;
  created_at: string;
}

export interface SeatRecord {
  id: string;
  agency_id: string;
  user_id: string | null;
  email: string;
  seat_role: SeatRole;
  status: SeatStatus;
  invite_token: string | null;
  invited_by: string | null;
  created_at: string;
}

export interface PitchRecord {
  id: string;
  listing_id: string;
  seller_id: string;
  pitcher_user_id: string;
  agency_id: string | null;
  commission_pct: number;
  exclusivity_days: number;
  pitch_message: string;
  marketing_plan_json: Record<string, unknown>;
  status: PitchStatus;
  created_at: string;
}

export interface LeadUnlockRecord {
  id: string;
  listing_id: string;
  seller_id: string;
  requester_user_id: string;
  agency_id: string | null;
  unlock_reason: string;
  unlocked_at: string;
}

export interface DeveloperProjectRecord {
  id: string;
  developer_user_id: string;
  title: string;
  slug: string;
  city: string;
  zone: string | null;
  country: 'MA' | 'AE';
  units_total: number;
  units_available: number;
  price_from_mad: number | null;
  price_from_aed: number | null;
  delivery_quarter: string | null;
  status: ProjectStatus;
  created_at: string;
}

export interface SellerContactRecord {
  user_id: string;
  phone: string | null;
  email: string | null;
  exact_address: string | null;
}

export const DEMO_AGENCY_ID = '11111111-1111-4111-8111-111111111111';

export const DEMO_ACTORS: Record<TivelaRole, { userId: string; agencyId: string | null; email: string }> = {
  buyer: { userId: 'demo-buyer-1', agencyId: null, email: 'buyer.demo@tivela.example' },
  seller: { userId: 'demo-seller-1', agencyId: null, email: 'seller.casa@example.com' },
  agent: { userId: 'demo-agent-1', agencyId: null, email: 'agent.indep@example.com' },
  agency_owner: { userId: 'demo-agency-owner-1', agencyId: DEMO_AGENCY_ID, email: 'owner.atlas@example.com' },
  agency_member: { userId: 'demo-agency-member-1', agencyId: DEMO_AGENCY_ID, email: 'agent.atlas@example.com' },
  developer: { userId: 'demo-developer-1', agencyId: null, email: 'dev.atlas@example.com' },
  admin: { userId: 'demo-admin-1', agencyId: null, email: 'admin@tivela.example' }
};

interface MemoryState {
  agencies: AgencyRecord[];
  seats: SeatRecord[];
  pitches: PitchRecord[];
  unlocks: LeadUnlockRecord[];
  projects: DeveloperProjectRecord[];
  sellers: SellerContactRecord[];
}

function nowIso(): string {
  return new Date().toISOString();
}

function seedMemory(): MemoryState {
  const created = '2026-12-01T09:00:00.000Z';
  return {
    agencies: [
      {
        id: DEMO_AGENCY_ID,
        name: 'Atlas Prestige Realty',
        slug: 'atlas-prestige-realty',
        city: 'Casablanca',
        country: 'MA',
        license_number: 'DEMO-LIC-0001',
        plan_tier: 'pro',
        max_seats: 5,
        verified: true,
        owner_id: 'demo-agency-owner-1',
        created_at: created
      }
    ],
    seats: [
      {
        id: '22222222-2222-4222-8222-222222222221',
        agency_id: DEMO_AGENCY_ID,
        user_id: 'demo-agency-owner-1',
        email: 'owner.atlas@example.com',
        seat_role: 'owner',
        status: 'active',
        invite_token: null,
        invited_by: null,
        created_at: created
      },
      {
        id: '22222222-2222-4222-8222-222222222222',
        agency_id: DEMO_AGENCY_ID,
        user_id: 'demo-agency-member-1',
        email: 'agent.atlas@example.com',
        seat_role: 'agent',
        status: 'active',
        invite_token: null,
        invited_by: 'demo-agency-owner-1',
        created_at: created
      }
    ],
    pitches: [
      {
        id: '33333333-3333-4333-8333-333333333331',
        listing_id: 'M-DEMO',
        seller_id: 'demo-seller-1',
        pitcher_user_id: 'demo-agent-1',
        agency_id: null,
        commission_pct: 2.5,
        exclusivity_days: 90,
        pitch_message: 'Représentation exclusive villa Bouskoura, shooting et portails internationaux.',
        marketing_plan_json: { channels: ['tivela', 'portails'], visits: 'semaine 1' },
        status: 'pending',
        created_at: created
      }
    ],
    unlocks: [],
    projects: [
      {
        id: '44444444-4444-4444-8444-444444444441',
        developer_user_id: 'demo-developer-1',
        title: 'Les Cèdres Bouskoura',
        slug: 'les-cedres-bouskoura-program',
        city: 'Bouskoura',
        zone: 'Golf City',
        country: 'MA',
        units_total: 48,
        units_available: 19,
        price_from_mad: 8900000,
        price_from_aed: null,
        delivery_quarter: '2027-Q4',
        status: 'selling',
        created_at: created
      },
      {
        id: '44444444-4444-4444-8444-444444444442',
        developer_user_id: 'demo-developer-1',
        title: 'Anfa Céleste Residences',
        slug: 'anfa-celeste-residences',
        city: 'Casablanca',
        zone: 'Casa Anfa',
        country: 'MA',
        units_total: 120,
        units_available: 64,
        price_from_mad: 4200000,
        price_from_aed: null,
        delivery_quarter: '2028-Q2',
        status: 'launching',
        created_at: created
      },
      {
        id: '44444444-4444-4444-8444-444444444443',
        developer_user_id: 'demo-developer-1',
        title: 'Creek Harbour Signature',
        slug: 'creek-harbour-signature',
        city: 'Dubai',
        zone: 'Dubai Creek Harbour',
        country: 'AE',
        units_total: 86,
        units_available: 31,
        price_from_mad: null,
        price_from_aed: 2450000,
        delivery_quarter: '2028-Q1',
        status: 'selling',
        created_at: created
      }
    ],
    sellers: [
      {
        user_id: 'demo-seller-1',
        phone: '+212 661 23 45 89',
        email: 'seller.casa@example.com',
        exact_address: '12 Villa des Oliviers, Bouskoura'
      }
    ]
  };
}

const memory: MemoryState = seedMemory();

export function isLiveStore(): boolean {
  return Boolean(isSupabaseConfigured() && getSupabaseAdmin());
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export async function getAgencyForActor(actor: RbacActor): Promise<AgencyRecord | null> {
  if (isLiveStore()) {
    const admin = getSupabaseAdmin();
    if (!admin) return null;
    if (actor.agencyId) {
      const { data } = await admin.from('agencies').select('*').eq('id', actor.agencyId).maybeSingle();
      if (data) return data as AgencyRecord;
    }
    const { data } = await admin.from('agencies').select('*').eq('owner_id', actor.userId).maybeSingle();
    return (data as AgencyRecord) ?? null;
  }

  if (actor.agencyId) {
    return clone(memory.agencies.find((a) => a.id === actor.agencyId) ?? null);
  }
  return clone(memory.agencies.find((a) => a.owner_id === actor.userId) ?? memory.agencies[0] ?? null);
}

export async function listSeats(agencyId: string): Promise<SeatRecord[]> {
  if (isLiveStore()) {
    const admin = getSupabaseAdmin();
    if (!admin) return [];
    const { data, error } = await admin.from('agency_seats').select('*').eq('agency_id', agencyId).order('created_at');
    if (error || !data) return [];
    return data as SeatRecord[];
  }
  return clone(memory.seats.filter((s) => s.agency_id === agencyId));
}

export async function inviteSeat(input: {
  agency: AgencyRecord;
  email: string;
  seat_role: SeatRole;
  invited_by: string;
}): Promise<{ seat?: SeatRecord; error?: string }> {
  const seats = await listSeats(input.agency.id);
  if (!canInviteSeat(input.agency.max_seats, seats)) {
    return { error: 'max_seats_reached' };
  }
  const email = input.email.trim().toLowerCase();
  if (seats.some((s) => s.email.toLowerCase() === email && s.status !== 'suspended')) {
    return { error: 'seat_exists' };
  }

  const seat: SeatRecord = {
    id: randomUUID(),
    agency_id: input.agency.id,
    user_id: null,
    email,
    seat_role: input.seat_role === 'owner' ? 'agent' : input.seat_role,
    status: 'invited',
    invite_token: randomUUID().replace(/-/g, ''),
    invited_by: input.invited_by,
    created_at: nowIso()
  };

  if (isLiveStore()) {
    const admin = getSupabaseAdmin();
    if (!admin) return { error: 'store_unavailable' };
    const { data, error } = await admin.from('agency_seats').insert(seat).select('*').single();
    if (error || !data) return { error: 'invite_failed' };
    return { seat: data as SeatRecord };
  }

  memory.seats.push(seat);
  return { seat: clone(seat) };
}

export async function updateSeat(input: {
  agencyId: string;
  seatId: string;
  seat_role?: SeatRole;
  status?: SeatStatus;
}): Promise<{ seat?: SeatRecord; error?: string }> {
  if (isLiveStore()) {
    const admin = getSupabaseAdmin();
    if (!admin) return { error: 'store_unavailable' };
    const patch: Record<string, string> = {};
    if (input.seat_role) patch.seat_role = input.seat_role;
    if (input.status) patch.status = input.status;
    const { data, error } = await admin
      .from('agency_seats')
      .update(patch)
      .eq('id', input.seatId)
      .eq('agency_id', input.agencyId)
      .select('*')
      .maybeSingle();
    if (error) return { error: 'update_failed' };
    if (!data) return { error: 'not_found' };
    return { seat: data as SeatRecord };
  }

  const seat = memory.seats.find((s) => s.id === input.seatId && s.agency_id === input.agencyId);
  if (!seat) return { error: 'not_found' };
  if (seat.seat_role === 'owner' && input.seat_role && input.seat_role !== 'owner') {
    return { error: 'cannot_demote_owner' };
  }
  if (input.seat_role) seat.seat_role = input.seat_role;
  if (input.status) seat.status = input.status;
  return { seat: clone(seat) };
}

export async function revokeSeat(agencyId: string, seatId: string): Promise<{ ok?: boolean; error?: string }> {
  if (isLiveStore()) {
    const admin = getSupabaseAdmin();
    if (!admin) return { error: 'store_unavailable' };
    const { data: existing } = await admin
      .from('agency_seats')
      .select('*')
      .eq('id', seatId)
      .eq('agency_id', agencyId)
      .maybeSingle();
    if (!existing) return { error: 'not_found' };
    if ((existing as SeatRecord).seat_role === 'owner') return { error: 'cannot_revoke_owner' };
    const { error } = await admin.from('agency_seats').delete().eq('id', seatId).eq('agency_id', agencyId);
    if (error) return { error: 'revoke_failed' };
    return { ok: true };
  }

  const idx = memory.seats.findIndex((s) => s.id === seatId && s.agency_id === agencyId);
  if (idx < 0) return { error: 'not_found' };
  if (memory.seats[idx].seat_role === 'owner') return { error: 'cannot_revoke_owner' };
  memory.seats.splice(idx, 1);
  return { ok: true };
}

export async function listPitchesForActor(actor: RbacActor, listingId?: string | null): Promise<PitchRecord[]> {
  if (isLiveStore()) {
    const admin = getSupabaseAdmin();
    if (!admin) return [];
    let query = admin.from('mandate_pitches').select('*').order('created_at', { ascending: false });
    if (listingId) query = query.eq('listing_id', listingId);
    if (actor.role === 'admin') {
      const { data } = await query;
      return (data as PitchRecord[]) ?? [];
    }
    if (actor.role === 'seller') {
      query = query.eq('seller_id', actor.userId);
    } else if (actor.role === 'agent') {
      query = query.eq('pitcher_user_id', actor.userId);
    } else if (actor.role === 'agency_owner' || actor.role === 'agency_member') {
      if (actor.agencyId) query = query.eq('agency_id', actor.agencyId);
      else query = query.eq('pitcher_user_id', actor.userId);
    } else {
      return [];
    }
    const { data } = await query;
    return (data as PitchRecord[]) ?? [];
  }

  return clone(
    memory.pitches.filter((p) => {
      if (listingId && p.listing_id !== listingId) return false;
      if (actor.role === 'admin') return true;
      if (actor.role === 'seller') return p.seller_id === actor.userId;
      if (actor.role === 'agent') return p.pitcher_user_id === actor.userId;
      if (actor.role === 'agency_owner' || actor.role === 'agency_member') {
        return p.agency_id === actor.agencyId || p.pitcher_user_id === actor.userId;
      }
      return false;
    })
  );
}

export async function createPitch(input: Omit<PitchRecord, 'id' | 'status' | 'created_at'>): Promise<{ pitch?: PitchRecord; error?: string }> {
  if (isLiveStore()) {
    const admin = getSupabaseAdmin();
    if (!admin) return { error: 'store_unavailable' };
    const { data: open } = await admin
      .from('mandate_pitches')
      .select('id')
      .eq('listing_id', input.listing_id)
      .eq('pitcher_user_id', input.pitcher_user_id)
      .in('status', ['pending', 'shortlisted', 'accepted'])
      .limit(1)
      .maybeSingle();
    if (open) return { error: 'pitch_exists' };

    const row = {
      ...input,
      status: 'pending' as const
    };
    const { data, error } = await admin.from('mandate_pitches').insert(row).select('*').single();
    if (error || !data) return { error: 'pitch_failed' };
    return { pitch: data as PitchRecord };
  }

  const duplicate = memory.pitches.find(
    (p) =>
      p.listing_id === input.listing_id &&
      p.pitcher_user_id === input.pitcher_user_id &&
      ['pending', 'shortlisted', 'accepted'].includes(p.status)
  );
  if (duplicate) return { error: 'pitch_exists' };
  const pitch: PitchRecord = {
    ...input,
    id: randomUUID(),
    status: 'pending',
    created_at: nowIso()
  };
  memory.pitches.push(pitch);
  return { pitch: clone(pitch) };
}

export async function getPitch(id: string): Promise<PitchRecord | null> {
  if (isLiveStore()) {
    const admin = getSupabaseAdmin();
    if (!admin) return null;
    const { data } = await admin.from('mandate_pitches').select('*').eq('id', id).maybeSingle();
    return (data as PitchRecord) ?? null;
  }
  return clone(memory.pitches.find((p) => p.id === id) ?? null);
}

export async function updatePitchStatus(id: string, status: PitchStatus): Promise<{ pitch?: PitchRecord; error?: string }> {
  if (isLiveStore()) {
    const admin = getSupabaseAdmin();
    if (!admin) return { error: 'store_unavailable' };
    const { data, error } = await admin.from('mandate_pitches').update({ status }).eq('id', id).select('*').maybeSingle();
    if (error) return { error: 'update_failed' };
    if (!data) return { error: 'not_found' };
    return { pitch: data as PitchRecord };
  }
  const pitch = memory.pitches.find((p) => p.id === id);
  if (!pitch) return { error: 'not_found' };
  pitch.status = status;
  return { pitch: clone(pitch) };
}

export async function findUnlock(listingId: string, requesterUserId: string, agencyId: string | null): Promise<LeadUnlockRecord | null> {
  if (isLiveStore()) {
    const admin = getSupabaseAdmin();
    if (!admin) return null;
    const { data } = await admin
      .from('lead_unlocks')
      .select('*')
      .eq('listing_id', listingId)
      .eq('requester_user_id', requesterUserId)
      .maybeSingle();
    if (data) return data as LeadUnlockRecord;
    if (agencyId) {
      const { data: agencyUnlock } = await admin
        .from('lead_unlocks')
        .select('*')
        .eq('listing_id', listingId)
        .eq('agency_id', agencyId)
        .maybeSingle();
      return (agencyUnlock as LeadUnlockRecord) ?? null;
    }
    return null;
  }
  return (
    clone(
      memory.unlocks.find(
        (u) =>
          u.listing_id === listingId &&
          (u.requester_user_id === requesterUserId || (agencyId !== null && u.agency_id === agencyId))
      ) ?? null
    )
  );
}

export async function createLeadUnlock(input: Omit<LeadUnlockRecord, 'id' | 'unlocked_at'>): Promise<LeadUnlockRecord> {
  const existing = await findUnlock(input.listing_id, input.requester_user_id, input.agency_id);
  if (existing) return existing;

  const row: LeadUnlockRecord = {
    ...input,
    id: randomUUID(),
    unlocked_at: nowIso()
  };

  if (isLiveStore()) {
    const admin = getSupabaseAdmin();
    if (admin) {
      const { data } = await admin.from('lead_unlocks').insert(row).select('*').single();
      if (data) return data as LeadUnlockRecord;
    }
  }

  memory.unlocks.push(row);
  return clone(row);
}

export async function hasAcceptedMandate(listingId: string, actor: RbacActor): Promise<boolean> {
  const pitches = await listPitchesForActor(
    actor.role === 'seller' ? { ...actor, role: 'admin' } : actor,
    listingId
  );
  return pitches.some(
    (p) =>
      p.status === 'accepted' &&
      (p.pitcher_user_id === actor.userId || (actor.agencyId !== null && p.agency_id === actor.agencyId))
  );
}

export async function getSellerContact(sellerId: string): Promise<SellerContactRecord | null> {
  if (isLiveStore()) {
    const admin = getSupabaseAdmin();
    if (!admin) return null;
    const { data } = await admin
      .from('user_profiles')
      .select('user_id, phone, email, exact_address')
      .eq('user_id', sellerId)
      .maybeSingle();
    if (!data) return null;
    return {
      user_id: data.user_id as string,
      phone: (data.phone as string | null) ?? null,
      email: (data.email as string | null) ?? null,
      exact_address: (data.exact_address as string | null) ?? null
    };
  }
  return clone(memory.sellers.find((s) => s.user_id === sellerId) ?? null);
}

export async function presentPitch(pitch: PitchRecord, actor: RbacActor) {
  const accepted = pitch.status === 'accepted' && (
    actor.role === 'admin' ||
    actor.userId === pitch.seller_id ||
    actor.userId === pitch.pitcher_user_id ||
    (actor.agencyId !== null && actor.agencyId === pitch.agency_id)
  );
  const unlock = await findUnlock(pitch.listing_id, actor.userId, actor.agencyId);
  const visible = canViewSellerContact({
    role: actor.role,
    userId: actor.userId,
    sellerId: pitch.seller_id,
    hasAcceptedMandate: accepted || (await hasAcceptedMandate(pitch.listing_id, actor)),
    hasLeadUnlock: Boolean(unlock)
  });
  const contact = await getSellerContact(pitch.seller_id);
  return {
    ...pitch,
    seller_contact: maskContactInfo(
      {
        phone: contact?.phone,
        email: contact?.email,
        address: contact?.exact_address
      },
      visible
    )
  };
}

export async function listDeveloperProjects(actor: RbacActor, city?: string | null): Promise<DeveloperProjectRecord[]> {
  if (isLiveStore()) {
    const admin = getSupabaseAdmin();
    if (!admin) return [];
    let query = admin.from('developer_projects').select('*').order('created_at', { ascending: false });
    if (actor.role !== 'admin') query = query.eq('developer_user_id', actor.userId);
    if (city) query = query.ilike('city', city);
    const { data } = await query;
    return (data as DeveloperProjectRecord[]) ?? [];
  }
  return clone(
    memory.projects.filter((p) => {
      if (actor.role !== 'admin' && p.developer_user_id !== actor.userId) return false;
      if (city && p.city.toLowerCase() !== city.toLowerCase()) return false;
      return true;
    })
  );
}

export async function createDeveloperProject(
  input: Omit<DeveloperProjectRecord, 'id' | 'created_at'>
): Promise<{ project?: DeveloperProjectRecord; error?: string }> {
  if (input.units_available > input.units_total) return { error: 'invalid_units' };

  if (isLiveStore()) {
    const admin = getSupabaseAdmin();
    if (!admin) return { error: 'store_unavailable' };
    const { data: existing } = await admin.from('developer_projects').select('id').eq('slug', input.slug).maybeSingle();
    if (existing) return { error: 'slug_exists' };
    const { data, error } = await admin.from('developer_projects').insert(input).select('*').single();
    if (error || !data) return { error: 'create_failed' };
    return { project: data as DeveloperProjectRecord };
  }

  if (memory.projects.some((p) => p.slug === input.slug)) return { error: 'slug_exists' };
  const project: DeveloperProjectRecord = {
    ...input,
    id: randomUUID(),
    created_at: nowIso()
  };
  memory.projects.push(project);
  return { project: clone(project) };
}

export function publicSeat(seat: SeatRecord, includeToken: boolean): Omit<SeatRecord, 'invite_token'> & { invite_token?: string | null } {
  if (includeToken) return { ...seat };
  return {
    id: seat.id,
    agency_id: seat.agency_id,
    user_id: seat.user_id,
    email: seat.email,
    seat_role: seat.seat_role,
    status: seat.status,
    invited_by: seat.invited_by,
    created_at: seat.created_at
  };
}
