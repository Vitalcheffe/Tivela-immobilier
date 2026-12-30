import { getSupabaseAdmin } from './data';
import { ALL_PLANS, getPlan, type PlanId } from './pricing';

export type AccountPlanId = 'free' | PlanId | 'premium';

export interface PlanLimits {
  id: string;
  seats: number | null;
  listingLimit: number | null;
  programmeLimit: number | null;
  featuredSlots: number;
}

const FALLBACK_LIMITS: Record<string, PlanLimits> = {
  free: { id: 'free', seats: 1, listingLimit: 3, programmeLimit: 1, featuredSlots: 0 },
  agent_independant: { id: 'agent_independant', seats: 1, listingLimit: 12, programmeLimit: 0, featuredSlots: 0 },
  agence_pro: { id: 'agence_pro', seats: 5, listingLimit: 40, programmeLimit: 0, featuredSlots: 1 },
  premium: { id: 'premium', seats: 15, listingLimit: 120, programmeLimit: 2, featuredSlots: 3 },
  agence_elite: { id: 'agence_elite', seats: 15, listingLimit: 120, programmeLimit: 2, featuredSlots: 3 },
  promoteur: { id: 'promoteur', seats: null, listingLimit: 0, programmeLimit: 8, featuredSlots: 2 },
  pack_mise_en_scene: { id: 'pack_mise_en_scene', seats: null, listingLimit: null, programmeLimit: null, featuredSlots: 1 },
  lead_unlock: { id: 'lead_unlock', seats: null, listingLimit: null, programmeLimit: null, featuredSlots: 0 }
};

export function paymentsEnabled(): boolean {
  const flag = process.env.PAYMENTS_ENABLED?.trim().toLowerCase();
  return flag === '1' || flag === 'true' || flag === 'yes';
}

export function planLimits(planId: string | null | undefined): PlanLimits {
  if (planId && FALLBACK_LIMITS[planId]) return FALLBACK_LIMITS[planId];
  return FALLBACK_LIMITS.free;
}

export function resolveAccountPlan(input: {
  billingPlanId?: string | null;
  accountTier?: string | null;
  agencyPlanTier?: string | null;
  role?: string | null;
}): string {
  if (input.billingPlanId && FALLBACK_LIMITS[input.billingPlanId]) return input.billingPlanId;
  if (input.accountTier === 'premium' || input.agencyPlanTier === 'enterprise') return 'premium';
  if (input.agencyPlanTier === 'pro') return 'agence_pro';
  if (input.role === 'developer' && input.accountTier === 'premium') return 'promoteur';
  if (input.role === 'agent') return 'free';
  return 'free';
}

export function withinLimit(used: number, limit: number | null): boolean {
  if (limit == null) return true;
  return used < limit;
}

export async function loadPlanLimits(planId: string): Promise<PlanLimits> {
  const fallback = planLimits(planId);
  const admin = getSupabaseAdmin();
  if (!admin) return fallback;
  const { data, error } = await admin
    .from('billing_plans')
    .select('id, seats, listing_limit, programme_limit, featured_slots')
    .eq('id', planId)
    .maybeSingle();
  if (error || !data) return fallback;
  return {
    id: String(data.id),
    seats: data.seats == null ? null : Number(data.seats),
    listingLimit: data.listing_limit == null ? null : Number(data.listing_limit),
    programmeLimit: data.programme_limit == null ? null : Number(data.programme_limit),
    featuredSlots: Number(data.featured_slots ?? 0)
  };
}

export async function loadActorPlan(userId: string, role: string, agencyId: string | null): Promise<{
  planId: string;
  limits: PlanLimits;
  accountTier: string | null;
}> {
  const admin = getSupabaseAdmin();
  if (!admin) {
    const planId = resolveAccountPlan({ role });
    return { planId, limits: planLimits(planId), accountTier: null };
  }
  const { data: profile } = await admin
    .from('user_profiles')
    .select('account_tier, billing_plan_id, agency_id')
    .eq('user_id', userId)
    .maybeSingle();
  let agencyPlan: string | null = null;
  const resolvedAgency = agencyId ?? (profile?.agency_id as string | null) ?? null;
  if (resolvedAgency) {
    const { data: agency } = await admin.from('agencies').select('plan_tier, account_tier').eq('id', resolvedAgency).maybeSingle();
    agencyPlan = (agency?.plan_tier as string | null) ?? null;
    if (agency?.account_tier === 'premium') {
      const planId = resolveAccountPlan({
        billingPlanId: (profile?.billing_plan_id as string | null) ?? null,
        accountTier: 'premium',
        agencyPlanTier: agencyPlan,
        role
      });
      return { planId, limits: await loadPlanLimits(planId), accountTier: 'premium' };
    }
  }
  const planId = resolveAccountPlan({
    billingPlanId: (profile?.billing_plan_id as string | null) ?? null,
    accountTier: (profile?.account_tier as string | null) ?? null,
    agencyPlanTier: agencyPlan,
    role
  });
  return {
    planId,
    limits: await loadPlanLimits(planId),
    accountTier: (profile?.account_tier as string | null) ?? null
  };
}

export function knownPlanIds(): string[] {
  return ['free', 'premium', ...ALL_PLANS.map((plan) => plan.id)];
}

export function checkoutPlan(id: string): PlanId | null {
  try {
    return getPlan(id as PlanId).id;
  } catch {
    return null;
  }
}
