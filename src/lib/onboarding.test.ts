import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  isOnboardingStep,
  nextOnboardingStep,
  onboardingProgressPct,
  onboardingStepsForRole,
  sanitizeCompletedSteps,
  type OnboardingStep
} from './onboarding.ts';

const ROLES = ['buyer', 'seller', 'agent', 'agency_owner', 'developer'] as const;

test('each market role gets five real, distinct, trilingual steps', () => {
  for (const role of ROLES) {
    const steps = onboardingStepsForRole(role);
    assert.equal(steps.length, 5, `${role} : 5 étapes`);
    const keys = new Set(steps.map((step) => step.key));
    assert.equal(keys.size, steps.length, `${role} : clés uniques`);
    for (const step of steps) {
      assert.ok(step.target.startsWith('/'), `${role}/${step.key} : cible interne`);
      for (const locale of ['fr', 'en', 'ar'] as const) {
        assert.ok(step.label[locale].trim().length >= 4, `${role}/${step.key} : libellé ${locale}`);
        assert.ok(step.hint[locale].trim().length >= 4, `${role}/${step.key} : aide ${locale}`);
      }
    }
  }
});

test('non-market roles get no onboarding', () => {
  assert.deepEqual(onboardingStepsForRole('admin'), []);
  assert.deepEqual(onboardingStepsForRole(null), []);
  assert.equal(onboardingProgressPct('admin', []), 0);
});

test('progress and next step follow the declared order', () => {
  const steps = onboardingStepsForRole('buyer');
  assert.equal(nextOnboardingStep('buyer', []), steps[0]);
  const done = [steps[0].key, steps[1].key];
  assert.equal(nextOnboardingStep('buyer', done)?.key, steps[2].key);
  assert.equal(onboardingProgressPct('buyer', done), 40);
  const all = steps.map((step) => step.key);
  assert.equal(nextOnboardingStep('buyer', all), null);
  assert.equal(onboardingProgressPct('buyer', all), 100);
});

test('step validation and sanitisation reject injected keys', () => {
  assert.equal(isOnboardingStep('buyer', 'activate_alert'), true);
  assert.equal(isOnboardingStep('buyer', 'invite_agent'), false, 'étape d’un autre rôle refusée');
  assert.equal(isOnboardingStep('seller', 'publish_listing'), true, 'même clé utilisée par deux rôles reste valide pour chacun');
  assert.deepEqual(sanitizeCompletedSteps('buyer', ['activate_alert', 'invite_agent', 'activate_alert', 42, null]), ['activate_alert']);
  assert.deepEqual(sanitizeCompletedSteps('buyer', 'not-an-array'), []);
});

test('steps structure is stable for persistence', () => {
  // Les clés sont stockées en base : elles ne doivent jamais changer de sens.
  const snapshot: Record<string, string[]> = {};
  for (const role of ROLES) {
    snapshot[role] = onboardingStepsForRole(role).map((step: OnboardingStep) => step.key);
  }
  assert.deepEqual(snapshot, {
    buyer: ['explore_market', 'activate_alert', 'save_favorite', 'finance_plan', 'first_visit'],
    seller: ['estimate_price', 'publish_listing', 'submit_review', 'first_pitch', 'track_sale'],
    agent: ['complete_profile', 'publish_listing', 'open_slots', 'first_response', 'first_pitch'],
    agency_owner: ['agency_profile', 'invite_agent', 'publish_listings', 'first_response', 'check_kpis'],
    developer: ['create_programme', 'import_brochure', 'enrich_immersive', 'update_units', 'follow_buyers']
  });
});
