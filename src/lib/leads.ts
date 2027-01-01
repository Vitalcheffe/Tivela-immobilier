import { getSupabaseAdmin } from './data';
import { computeLeadScore, type LeadSignals } from './lead-score';
import { detectLanguage } from './chat-engine';
import { sendLeadAlert } from './notify';
import { routeLeadToOwner } from './lead-routing';
import { pushNotification, recordLeadEvent } from './notifications';
import type { CurrencyCode, LeadProfile, LeadSource } from './types';

/**
 * Persistance des leads — Supabase si configuré, sinon log serveur structuré.
 */

export interface SaveLeadInput {
  name?: string | null;
  phone?: string | null;
  email?: string | null;
  interest?: string | null;
  interest_property?: string | null;
  source: LeadSource;
  language?: string;
  lead_score?: number;
  summary?: string;
  signals?: LeadSignals;
  budget?: number | null;
  currency?: CurrencyCode | null;
  profile?: LeadProfile | null;
  timeline?: 'immediate' | '6m' | '12m' | 'exploring' | null;
  financing?: string | null;
  qualification?: Record<string, unknown> | null;
}

export async function saveLead(input: SaveLeadInput): Promise<{ saved: boolean; id?: string }> {
  const signals = input.signals ?? extractBasicSignals(input);
  const score = input.lead_score ?? computeLeadScore(signals);

  const admin = getSupabaseAdmin();
  if (admin) {
    const { data, error } = await admin
      .from('leads')
      .insert({
        name: input.name ?? null,
        phone: input.phone ?? null,
        email: input.email ?? null,
        interest: input.interest ?? null,
        interest_property: input.interest_property ?? null,
        budget: input.budget ?? input.signals?.budget ?? null,
        currency: input.currency ?? input.signals?.currency ?? null,
        source: input.source,
        language: input.language ?? detectLanguage(String(input.interest ?? '')),
        lead_score: score,
        status: 'new',
        notes: input.summary ?? null,
        profile: input.profile ?? signals.profile ?? null,
        timeline: input.timeline ?? signals.timeline ?? null,
        financing: input.financing ?? null,
        qualification: input.qualification ?? {}
      })
      .select('id')
      .single();
    if (error && /profile|timeline|financing|qualification/i.test(error.message)) {
      const retry = await admin
        .from('leads')
        .insert({
          name: input.name ?? null,
          phone: input.phone ?? null,
          email: input.email ?? null,
          interest: input.interest ?? null,
          interest_property: input.interest_property ?? null,
          budget: input.budget ?? input.signals?.budget ?? null,
          currency: input.currency ?? input.signals?.currency ?? null,
          source: input.source,
          language: input.language ?? detectLanguage(String(input.interest ?? '')),
          lead_score: score,
          status: 'new',
          notes: input.summary ?? null
        })
        .select('id')
        .single();
      if (!retry.error && retry.data) {
        const routed = await routeLeadToOwner(admin, retry.data.id as string, input.interest_property);
        await recordLeadEvent({ leadId: retry.data.id as string, kind: 'created', toStatus: 'new' });
        if (routed.assignedUserId) {
          await pushNotification({
            userId: routed.assignedUserId,
            kind: 'lead',
            title: 'Nouveau lead Tivela',
            body: input.name || input.interest || input.source,
            href: '/workspace'
          });
        }
        await sendLeadAlert({
          name: input.name,
          phone: input.phone,
          email: input.email,
          score,
          source: input.source,
          interest: input.interest ?? input.interest_property,
          summary: input.summary,
          assignedAgencyId: routed.assignedAgencyId,
          assignedUserId: routed.assignedUserId
        });
        return { saved: true, id: retry.data.id as string };
      }
    }
    if (!error && data) {
      const routed = await routeLeadToOwner(admin, data.id as string, input.interest_property);
      await recordLeadEvent({ leadId: data.id as string, kind: 'created', toStatus: 'new' });
      if (routed.assignedUserId) {
        await pushNotification({
          userId: routed.assignedUserId,
          kind: 'lead',
          title: 'Nouveau lead Tivela',
          body: input.name || input.interest || input.source,
          href: '/workspace'
        });
      }
      await sendLeadAlert({
        name: input.name,
        phone: input.phone,
        email: input.email,
        score,
        source: input.source,
        interest: input.interest ?? input.interest_property,
        summary: input.summary,
        assignedAgencyId: routed.assignedAgencyId,
        assignedUserId: routed.assignedUserId
      });
      void import('@/features/scoring/enrich').then((mod) => mod.enrichLeadScore(data.id as string)).catch((err) => {
        console.error('[lead-score]', err);
      });
      return { saved: true, id: data.id as string };
    }
    console.error('[leads] insert error', error);
  }

  console.info(
    '[lead-unstored]',
    JSON.stringify({ ...input, lead_score: score, signals })
  );
  await sendLeadAlert({
    name: input.name,
    phone: input.phone,
    email: input.email,
    score,
    source: input.source,
    interest: input.interest ?? input.interest_property,
    summary: input.summary
  });
  return { saved: false };
}

function extractBasicSignals(input: SaveLeadInput): LeadSignals {
  const text = [input.name, input.phone, input.interest, input.interest_property].filter(Boolean).join(' ');
  const phoneOrEmail = Boolean(input.phone || input.email);
  return {
    hasContact: phoneOrEmail,
    hasPropertyInterest: Boolean(input.interest_property),
    cityMatch: /casablanca|bouskoura|anfa|marrakech|tanger|dubai|dubaï|palmeraie|marina|downtown|creek|hills|bouskoura/i.test(text),
    messageCount: 1,
    profile: (text.match(/mre|gulf|europe|invest/i)?.[0]?.toLowerCase() as LeadProfile) ?? null
  };
}
