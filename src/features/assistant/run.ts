import { convertToModelMessages, generateText, streamText, stepCountIs, type ModelMessage } from 'ai';
import { runConcierge } from '@/lib/chat-engine';
import { ASSISTANT_MODEL, gatewayAvailable } from './model';
import { assistantSystemPrompt } from './prompt';
import { createAssistantTools, type AssistantToolContext } from './tools';
import { detectAssistantLocale, isDarijaInput, type AssistantLocale } from './language';
import { INJECTION_REFUSAL, looksLikeInjection, sanitizeUserText } from './guardrails';
import { logAssistantEvent } from './log';
import { actionContextPrompt, extractLastUserActions, type TivelaUIMessage } from './actions';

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
export async function streamAssistantUI(messages: TivelaUIMessage[], ctx: AssistantToolContext) {
  const last = lastUserText(messages);
  const locale = detectAssistantLocale(last, ctx.locale);
  const actions = extractLastUserActions(messages);
  const system = [
    assistantSystemPrompt(locale, isDarijaInput(last)),
    actions.length ? actionContextPrompt(actions) : ''
  ]
    .filter(Boolean)
    .join('\n\n');

  return streamText({
    model: ASSISTANT_MODEL,
    system,
    messages: await convertToModelMessages(messages),
    tools: createAssistantTools({ ...ctx, locale }),
    stopWhen: stepCountIs(6),
    // Les arguments structurés du quiz peuvent être longs : 500 tokens
    // tronquaient l'appel d'outil. 1200 reste rapide et suffisant.
    maxOutputTokens: 1200
  });
}
