import { convertToModelMessages, generateText, streamText, stepCountIs, type ModelMessage } from 'ai';
import { runConcierge } from '@/lib/chat-engine';
import { getSupabaseAdmin } from '@/lib/data';
import { leadScopeForActor } from '@/lib/lead-scope';
import { ASSISTANT_MODEL, gatewayAvailable } from './model';
import { assistantSystemPrompt } from './prompt';
import { createAssistantTools, type AssistantToolContext } from './tools';
import { detectAssistantLocale, isDarijaInput, type AssistantLocale } from './language';
import { INJECTION_REFUSAL, looksLikeInjection, sanitizeUserText } from './guardrails';
import { logAssistantEvent } from './log';
import { actionContextPrompt, extractLastUserActions, type TivelaUIMessage } from './actions';
import {
  pageContextPrompt,
  type AdvisorPageContext,
  type AdvisorVisitorIntent
} from './page-context';

export interface AssistantTurn {
  role: 'user' | 'assistant';
  content: string;
}

function toModelMessages(history: AssistantTurn[]): ModelMessage[] {
  return history.map((item) => ({ role: item.role, content: item.content }));
}

/** Dernier texte utilisateur d'un historique UIMessage (pour langue, guardrails, logs). */
export function lastUserText(messages: TivelaUIMessage[]): string {
  for (let i = messages.length - 1; i >= 0; i -= 1) {
    const message = messages[i];
    if (message.role !== 'user') continue;
    return sanitizeUserText(
      (message.parts ?? [])
        .filter((part): part is { type: 'text'; text: string } => part.type === 'text')
        .map((part) => part.text)
        .join('\n')
        .trim()
    );
  }
  return '';
}

export async function runAssistantText(
  history: AssistantTurn[],
  ctx: AssistantToolContext
): Promise<{ text: string; locale: AssistantLocale; engine: 'llm' | 'fallback' }> {
  const last = sanitizeUserText(history.filter((item) => item.role === 'user').at(-1)?.content ?? '');
  const locale = detectAssistantLocale(last, ctx.locale);
  if (looksLikeInjection(last)) {
    await logAssistantEvent({ channel: ctx.channel, sessionKey: ctx.sessionKey, locale, event: 'blocked_injection' });
    return { locale, engine: 'fallback', text: INJECTION_REFUSAL[locale] };
  }

  if (!gatewayAvailable()) {
    const fallback = await runConcierge(history);
    await logAssistantEvent({ channel: ctx.channel, sessionKey: ctx.sessionKey, locale, event: 'fallback_no_gateway' });
    return { text: fallback.reply, locale: fallback.language, engine: 'fallback' };
  }

  try {
    const result = await generateText({
      model: ASSISTANT_MODEL,
      system: assistantSystemPrompt(locale, isDarijaInput(last)),
      messages: toModelMessages(history),
      tools: createAssistantTools({ ...ctx, locale }),
      stopWhen: stepCountIs(6),
      maxOutputTokens: 500
    });
    await logAssistantEvent({
      channel: ctx.channel,
      sessionKey: ctx.sessionKey,
      locale,
      event: 'generate',
      detail: { tools: result.toolCalls.map((call) => call.toolName) }
    });
    return { text: result.text || (await runConcierge(history)).reply, locale, engine: 'llm' };
  } catch (error) {
    console.error('[assistant-generate]', error);
    const fallback = await runConcierge(history);
    await logAssistantEvent({ channel: ctx.channel, sessionKey: ctx.sessionKey, locale, event: 'fallback_error' });
    return { text: fallback.reply, locale: fallback.language, engine: 'fallback' };
  }
}

export function streamAssistant(history: AssistantTurn[], ctx: AssistantToolContext) {
  const last = sanitizeUserText(history.filter((item) => item.role === 'user').at(-1)?.content ?? '');
  const locale = detectAssistantLocale(last, ctx.locale);
  return streamText({
    model: ASSISTANT_MODEL,
    system: assistantSystemPrompt(locale, isDarijaInput(last)),
    messages: toModelMessages(history),
    tools: createAssistantTools({ ...ctx, locale }),
    stopWhen: stepCountIs(6),
    maxOutputTokens: 500
  });
}

/**
 * Tour de conversation « interface générée » : historique UIMessage (parts),
 * actions structurées des cartes réinjectées dans le prompt, streaming
 * exploitable par useChat (tool parts → composants).
 */
export async function streamAssistantUI(
  messages: TivelaUIMessage[],
  ctx: AssistantToolContext,
  copilotSystem = '',
  page?: AdvisorPageContext,
  intent?: AdvisorVisitorIntent | null
) {
  const last = lastUserText(messages);
  const locale = detectAssistantLocale(last, ctx.locale);
  const actions = extractLastUserActions(messages);
  const system = [
    assistantSystemPrompt(locale, isDarijaInput(last)),
    page ? pageContextPrompt(page, intent ?? null) : '',
    copilotSystem,
    actions.length ? actionContextPrompt(actions) : ''
  ]
    .filter(Boolean)
    .join('\n\n');

  return streamText({
    model: ASSISTANT_MODEL,
    system,
    // Un flux coupé après un appel d'outil laisse un outil sans résultat : on l'ignore
    // plutôt que de faire rejeter tous les tours suivants par le fournisseur.
    messages: await convertToModelMessages(messages, { ignoreIncompleteToolCalls: true }),
    tools: createAssistantTools({ ...ctx, locale }),
    stopWhen: stepCountIs(6),
    // Les arguments structurés du quiz peuvent être longs : 500 tokens
    // tronquaient l'appel d'outil. 1200 reste rapide et suffisant.
    maxOutputTokens: 1200
  });
}

/* ------------------------------------------------------------------ */
/* Mode copilote : contexte réel du compte (compteurs rapides).        */
/* Une requête max par rôle, données déjà visibles dans l'espace.      */
/* ------------------------------------------------------------------ */

export async function copilotCounts(actor: {
  userId: string;
  role: string;
  agencyId: string | null;
}): Promise<string> {
  const admin = getSupabaseAdmin();
  if (!admin) return '';
  const role = actor.role;
  try {
    if (role === 'developer') {
      const { count: programmes } = await admin
        .from('developer_projects')
        .select('id', { count: 'exact', head: true })
        .eq('developer_user_id', actor.userId);
      return `Ses programmes publiés : ${programmes ?? 0}.`;
    }
    if (role === 'seller') {
      const { count: listings } = await admin
        .from('properties')
        .select('id', { count: 'exact', head: true })
        .eq('owner_user_id', actor.userId);
      return `Ses annonces : ${listings ?? 0}.`;
    }
    if (role === 'buyer') {
      const { count: searches } = await admin
        .from('saved_searches')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', actor.userId)
        .eq('active', true);
      return `Ses alertes actives : ${searches ?? 0}.`;
    }
    if (role === 'agent' || role === 'agency_owner' || role === 'agency_member') {
      const scope = leadScopeForActor(actor as Parameters<typeof leadScopeForActor>[0]);
      if (scope.kind === 'none') return '';
      let query = admin.from('leads').select('id', { count: 'exact', head: true });
      if (scope.kind === 'agency') query = query.eq('assigned_agency_id', scope.agencyId);
      else if (scope.kind === 'user') query = query.eq('assigned_user_id', scope.userId);
      const { count: total } = await query;
      const fresh = await admin
        .from('leads')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'new')
        .gte('created_at', new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString());
      return `Leads dans son périmètre : ${total ?? 0} (dont ${fresh.count ?? 0} nouveaux cette semaine, à traiter en priorité).`;
    }
  } catch (error) {
    console.error('[copilot-counts]', error);
  }
  return '';
}
