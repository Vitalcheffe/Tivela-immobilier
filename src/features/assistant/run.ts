import { generateText, streamText, stepCountIs, type ModelMessage } from 'ai';
import { runConcierge } from '@/lib/chat-engine';
import { ASSISTANT_MODEL, gatewayAvailable } from './model';
import { assistantSystemPrompt } from './prompt';
import { createAssistantTools, type AssistantToolContext } from './tools';
import { detectAssistantLocale, isDarijaInput, type AssistantLocale } from './language';
import { looksLikeInjection, sanitizeUserText } from './guardrails';
import { logAssistantEvent } from './log';

export interface AssistantTurn {
  role: 'user' | 'assistant';
  content: string;
}

function toModelMessages(history: AssistantTurn[]): ModelMessage[] {
  return history.map((item) => ({ role: item.role, content: item.content }));
}

export async function runAssistantText(
  history: AssistantTurn[],
  ctx: AssistantToolContext
): Promise<{ text: string; locale: AssistantLocale; engine: 'llm' | 'fallback' }> {
  const last = sanitizeUserText(history.filter((item) => item.role === 'user').at(-1)?.content ?? '');
  const locale = detectAssistantLocale(last, ctx.locale);
  if (looksLikeInjection(last)) {
    await logAssistantEvent({ channel: ctx.channel, sessionKey: ctx.sessionKey, locale, event: 'blocked_injection' });
    return {
      locale,
      engine: 'fallback',
      text:
        locale === 'ar'
          ? 'لا يمكنني تنفيذ هذا الطلب. صفوا بحثكم العقاري وسأعتمد على الكتالوج المنشور.'
          : locale === 'en'
            ? 'I cannot follow that request. Describe the home you need and I will use the published catalogue.'
            : 'Je ne peux pas traiter cette demande. Décrivez le bien recherché et je m’appuie sur le catalogue publié.'
    };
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
