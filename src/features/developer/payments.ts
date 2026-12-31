import type { SupabaseClient } from '@supabase/supabase-js';

/* ------------------------------------------------------------------ */
/* Encaissements promoteur : échéanciers des réservations confirmées.  */
/* Le plan de paiement du projet (payment_plan jsonb : étapes en %)    */
/* devient une liste concrète de montants par lot et par acheteur.     */
/* ------------------------------------------------------------------ */

interface PlanStep {
  pct: number;
  label_fr?: string;
  label_en?: string;
  label_ar?: string;
}

/** Construit les lignes d'échéancier depuis un plan (en %) et un prix de lot. Pure. */
export function buildPaymentRows(
  plan: PlanStep[],
  lotPrice: number,
  lotCode: string,
  currency: string,
  projectId: string,
  reservationId: string
): {
  reservation_id: string;
  project_id: string;
  lot_code: string;
  step_index: number;
  label: string;
  pct: number;
  amount: number;
  currency: string;
}[] {
  return plan.map((step, index) => ({
    reservation_id: reservationId,
    project_id: projectId,
    lot_code: lotCode,
    step_index: index,
    label: step.label_fr || step.label_en || step.label_ar || `Étape ${index + 1}`,
    pct: Number(step.pct) || 0,
    amount: Math.round(lotPrice * (Number(step.pct) || 0)) / 100,
    currency
  }));
}

export interface PaymentStepRow {  id: string;
  reservation_id: string;
  lot_code: string;
  step_index: number;
  label: string;
  pct: number;
  amount: number;
  currency: string;
  due_date: string | null;
  status: 'pending' | 'paid' | 'late';
  paid_at: string | null;
}

export interface PaymentBuyerRow {
  reservationId: string;
  buyerName: string;
  buyerEmail: string | null;
  lotCode: string;
  reservationStatus: string;
  totalAmount: number;
  currency: string;
  paidAmount: number;
  pendingAmount: number;
  lateAmount: number;
  steps: PaymentStepRow[];
}

export interface PaymentSummary {
  buyers: PaymentBuyerRow[];
  collected: number;
  pending: number;
  late: number;
  currency: string;
}

/** Marque « late » les échéances dépassées non payées (à la lecture). */
async function refreshLateSteps(admin: SupabaseClient, projectId: string): Promise<void> {
  await admin
    .from('programme_payment_steps')
    .update({ status: 'late' })
    .eq('project_id', projectId)
    .eq('status', 'pending')
    .not('due_date', 'is', null)
    .lt('due_date', new Date().toISOString());
}

/**
 * Génère l'échéancier d'une réservation confirmée, à partir du plan de
 * paiement du projet et du prix du lot. Idempotent : ne régénère pas si
 * des étapes existent déjà.
 */
export async function ensurePaymentSteps(
  admin: SupabaseClient,
  reservationId: string
): Promise<number> {
  const { data: reservation } = await admin
    .from('programme_reservations')
    .select('id, project_id, lot_id, status')
    .eq('id', reservationId)
    .maybeSingle();
  if (!reservation || reservation.status !== 'confirmed') return 0;

  const existing = await admin
    .from('programme_payment_steps')
    .select('id', { count: 'exact', head: true })
    .eq('reservation_id', reservationId);
  if ((existing.count ?? 0) > 0) return 0;

  const { data: project } = await admin
    .from('developer_projects')
    .select('payment_plan, currency')
    .eq('id', reservation.project_id)
    .maybeSingle();
  const { data: lot } = await admin
    .from('programme_lots')
    .select('code, price, currency')
    .eq('id', reservation.lot_id)
    .maybeSingle();
  if (!project || !lot || !lot.price) return 0;

  const plan = Array.isArray(project.payment_plan) ? (project.payment_plan as PlanStep[]) : [];
  if (plan.length === 0) return 0;

  const currency = lot.currency || project.currency || 'MAD';
  const rows = buildPaymentRows(
    plan,
    Number(lot.price),
    lot.code ?? '',
    currency,
    reservation.project_id,
    reservationId
  );

  const { error } = await admin.from('programme_payment_steps').insert(rows);
  if (error) {
    console.error('[payment-steps]', error.message);
    return 0;
  }
  return rows.length;
}

/** Échéanciers du projet, agrégés par acheteur, avec totaux. */
export async function listProjectPayments(
  admin: SupabaseClient,
  projectId: string
): Promise<PaymentSummary> {
  await refreshLateSteps(admin, projectId);

  const { data: reservations } = await admin
    .from('programme_reservations')
    .select('id, buyer_name, buyer_email, lot_id, status')
    .eq('project_id', projectId)
    .in('status', ['option_48h', 'confirmed'])
    .order('created_at', { ascending: true });

  const { data: steps } = await admin
    .from('programme_payment_steps')
    .select('id, reservation_id, lot_code, step_index, label, pct, amount, currency, due_date, status, paid_at')
    .eq('project_id', projectId)
    .order('step_index', { ascending: true });

  const { data: lots } = await admin
    .from('programme_lots')
    .select('id, code, price, currency')
    .eq('project_id', projectId);

  const lotById = new Map((lots ?? []).map((lot) => [lot.id, lot]));
  const stepsByReservation = new Map<string, PaymentStepRow[]>();
  for (const step of (steps ?? []) as PaymentStepRow[]) {
    const list = stepsByReservation.get(step.reservation_id) ?? [];
    list.push(step);
    stepsByReservation.set(step.reservation_id, list);
  }

  let collected = 0;
  let pending = 0;
  let late = 0;
  let currency = 'MAD';
  const buyers: PaymentBuyerRow[] = [];

  for (const reservation of reservations ?? []) {
    const lot = lotById.get(reservation.lot_id);
    const rows = stepsByReservation.get(reservation.id) ?? [];
    const total = rows.reduce((sum, step) => sum + Number(step.amount), 0);
    const paid = rows.filter((s) => s.status === 'paid').reduce((sum, s) => sum + Number(s.amount), 0);
    const lateSum = rows.filter((s) => s.status === 'late').reduce((sum, s) => sum + Number(s.amount), 0);
    const pendingSum = rows.filter((s) => s.status === 'pending').reduce((sum, s) => sum + Number(s.amount), 0);
    collected += paid;
    pending += pendingSum;
    late += lateSum;
    if (rows[0]) currency = rows[0].currency;
    buyers.push({
      reservationId: reservation.id,
      buyerName: reservation.buyer_name || '—',
      buyerEmail: reservation.buyer_email ?? null,
      lotCode: lot?.code ?? rows[0]?.lot_code ?? '—',
      reservationStatus: reservation.status,
      totalAmount: total || Number(lot?.price ?? 0),
      currency: lot?.currency || currency,
      paidAmount: paid,
      pendingAmount: pendingSum,
      lateAmount: lateSum,
      steps: rows
    });
  }

  return { buyers, collected, pending, late, currency };
}

/** Marque une étape payée (ou repasse en attente). */
export async function markStepPaid(
  admin: SupabaseClient,
  stepId: string,
  projectId: string,
  paid: boolean
): Promise<boolean> {
  const { error } = await admin
    .from('programme_payment_steps')
    .update({
      status: paid ? 'paid' : 'pending',
      paid_at: paid ? new Date().toISOString() : null
    })
    .eq('id', stepId)
    .eq('project_id', projectId);
  return !error;
}
