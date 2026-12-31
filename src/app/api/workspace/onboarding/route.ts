import { NextResponse } from 'next/server';
import { z } from 'zod';
import { resolveActor } from '@/lib/rbac-auth';
import { getSupabaseAdmin } from '@/lib/data';
import { missingRelation } from '@/lib/supply-store';
import {
  isOnboardingStep,
  onboardingProgressPct,
  onboardingStepsForRole,
  sanitizeCompletedSteps
} from '@/lib/onboarding';

export const runtime = 'nodejs';

/* ------------------------------------------------------------------ */
/* Progression d'onboarding du compte connecté.                        */
/* GET  → étapes du rôle + clés accomplies (steps toujours renvoyées,  */
/*        même si la migration n'est pas encore appliquée).            */
/* POST → coche/décoche une étape (clé validée contre le rôle).        */
/* ------------------------------------------------------------------ */

const PostSchema = z.object({
  step: z.string().min(1).max(60),
  done: z.boolean().default(true)
});

async function loadCompleted(userId: string, role: string): Promise<string[] | null> {
  const admin = getSupabaseAdmin();
  if (!admin) return null;
  try {
    const { data, error } = await admin
      .from('onboarding_progress')
      .select('completed')
      .eq('user_id', userId)
      .maybeSingle();
    if (error) {
      if (missingRelation(error.message)) return [];
      throw error;
    }
    return sanitizeCompletedSteps(role, data?.completed);
  } catch (error) {
    if (error instanceof Error && missingRelation(error.message)) return [];
    throw error;
  }
}

export async function GET(req: Request) {
  const actor = await resolveActor(req).catch(() => null);
  if (!actor) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const steps = onboardingStepsForRole(actor.role);
  if (steps.length === 0) {
    return NextResponse.json({ role: actor.role, steps: [], completed: [], progressPct: 0 });
  }

  try {
    const completed = await loadCompleted(actor.userId, actor.role);
    return NextResponse.json({
      role: actor.role,
      steps,
      completed: completed ?? [],
      progressPct: onboardingProgressPct(actor.role, completed ?? [])
    });
  } catch (error) {
    console.error('[onboarding-get]', error);
    return NextResponse.json({ error: 'server_error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const actor = await resolveActor(req).catch(() => null);
  if (!actor) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }
  const parsed = PostSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'invalid_body' }, { status: 400 });
  if (!isOnboardingStep(actor.role, parsed.data.step)) {
    return NextResponse.json({ error: 'unknown_step' }, { status: 400 });
  }

  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ error: 'store_unavailable' }, { status: 503 });

  try {
    const current = (await loadCompleted(actor.userId, actor.role)) ?? [];
    const done = new Set(current);
    if (parsed.data.done) done.add(parsed.data.step);
    else done.delete(parsed.data.step);
    const completed = sanitizeCompletedSteps(actor.role, [...done]);

    const { error } = await admin.from('onboarding_progress').upsert(
      {
        user_id: actor.userId,
        role: actor.role,
        completed,
        updated_at: new Date().toISOString()
      },
      { onConflict: 'user_id' }
    );
    if (error) {
      if (missingRelation(error.message)) return NextResponse.json({ error: 'migration_required' }, { status: 503 });
      throw error;
    }
    return NextResponse.json({
      ok: true,
      completed,
      progressPct: onboardingProgressPct(actor.role, completed)
    });
  } catch (error) {
    console.error('[onboarding-post]', error);
    return NextResponse.json({ error: 'server_error' }, { status: 500 });
  }
}
