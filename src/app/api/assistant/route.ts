import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  createUIMessageStream,
  createUIMessageStreamResponse,
  type UIMessage,
  type UIMessageChunk
} from 'ai';
import { clientIp, rateLimitedDurable } from '@/lib/rate-limit';
import { sessionHash } from '@/lib/analytics';
import { gatewayAvailable } from '@/features/assistant/model';
import { INJECTION_REFUSAL, looksLikeInjection, sanitizeUserText } from '@/features/assistant/guardrails';
import { lastUserText, runAssistantText, streamAssistant, streamAssistantUI } from '@/features/assistant/run';
import { copilotCounts } from '@/features/assistant/run';
import { copilotRoleFraming } from '@/features/assistant/prompt';
import { onboardingStepsForRole } from '@/lib/onboarding';
import { resolveActor } from '@/lib/rbac-auth';
import { logAssistantEvent } from '@/features/assistant/log';
import type { AssistantLocale } from '@/features/assistant/language';
import { sanitizeActionData, type TivelaUIMessage } from '@/features/assistant/actions';
import { getSupabaseAdmin } from '@/lib/data';
import { sanitizePageContext, sanitizeVisitorIntent } from '@/features/assistant/page-context';

export const runtime = 'nodejs';
export const maxDuration = 30;

/* ------------------------------------------------------------------ */
/* Protocole v2 (interface générée) :                                  */
/*   { messages: UIMessage[](parts), locale }                          */
/* → flux UIMessage (texte + tool parts) exploitable par useChat.      */
/* Protocole v1 conservé : { messages: {role, content}[], stream? }    */
/* → JSON ou flux texte brut (clients existants, WhatsApp web).        */
/* ------------------------------------------------------------------ */

const LegacyBodySchema = z.object({
  messages: z
    .array(z.object({ role: z.enum(['user', 'assistant']), content: z.string().min(1).max(2000) }))
    .min(1)
    .max(40),
  locale: z.enum(['fr', 'en', 'ar']).default('fr'),
  stream: z.boolean().optional()
});

const MAX_MESSAGES = 40;
const MAX_PARTS = 80;

function isV2Body(body: unknown): body is { messages: UIMessage[]; locale?: string } {
  if (!body || typeof body !== 'object') return false;
  const messages = (body as { messages?: unknown }).messages;
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > MAX_MESSAGES) return false;
  const first = messages[0] as { parts?: unknown } | null;
  return Boolean(first && typeof first === 'object' && Array.isArray(first.parts));
}

/**
 * Nettoie l'historique UIMessage avant conversion : texte assaini, parts
 * outils incomplets (stream interrompu) retirés — sinon la conversion en
 * messages modèle échoue faute de résultat d'outil.
 */
function sanitizeUIMessages(messages: UIMessage[]): TivelaUIMessage[] {
  return messages.map((message) => ({
    id: typeof message.id === 'string' ? message.id.slice(0, 64) : '',
    role: message.role,
    parts: (message.parts ?? [])
      .filter((part) => part.type !== 'file')
      .filter(
        (part) =>
          !String(part.type).startsWith('tool-') ||
          (part as { state?: string }).state !== 'input-streaming'
      )
      .slice(0, MAX_PARTS)
      .map((part) => {
        if (part.type === 'text') {
          return { type: 'text' as const, text: sanitizeUserText((part as { text?: string }).text ?? '') };
        }
        // Les actions des cartes sont validées par zod : toute autre charge est écartée.
        if (part.type === 'data-action') {
          const action = sanitizeActionData((part as { data?: unknown }).data);
          if (!action) return null;
          return { ...part, data: action } as typeof part;
        }
        return part;
      })
      .filter((part): part is NonNullable<typeof part> => part !== null)
  })) as TivelaUIMessage[];
}

/** Flux UI monobloc (repli sans passerelle, refus d'injection). */
function textOnlyStream(text: string): Response {
  const stream = createUIMessageStream({
    execute: ({ writer }) => {
      const chunks: UIMessageChunk[] = [
        { type: 'text-start', id: 'fallback' },
        { type: 'text-delta', id: 'fallback', delta: text },
        { type: 'text-end', id: 'fallback' }
      ];
      for (const chunk of chunks) writer.write(chunk);
    }
  });
  return createUIMessageStreamResponse({ stream });
}

/** Aplatit un historique UIMessage en tours texte pour le concierge déterministe. */
function flattenToTurns(messages: TivelaUIMessage[]): { role: 'user' | 'assistant'; content: string }[] {
  return messages
    .filter((message) => message.role === 'user' || message.role === 'assistant')
    .map((message) => ({
      role: message.role as 'user' | 'assistant',
      content: (message.parts ?? [])
        .filter((part): part is { type: 'text'; text: string } => part.type === 'text')
        .map((part) => part.text)
        .join('\n')
        .slice(0, 2000)
    }))
    .filter((message) => message.content.trim().length > 0);
}

async function persistConversation(
  sessionKey: string,
  locale: string,
  messages: { role: string; content: string; at?: string }[],
  reply: string,
  tools?: string[],
  extra?: { pagePath?: string; summary?: string }
) {
  const admin = getSupabaseAdmin();
  if (!admin) return;
  const payload = {
    channel: 'web',
    language: locale,
    session_key: sessionKey,
    locale,
    messages: [...messages, { role: 'assistant', content: reply, at: new Date().toISOString() }],
    qualification: tools?.length ? { tools } : {},
    updated_at: new Date().toISOString(),
    page_path: extra?.pagePath ?? null,
    summary: extra?.summary ?? reply.slice(0, 400)
  };
  try {
    // Les anciennes clés ont plusieurs lignes (un insert par tour) : on prend la plus récente.
    const existing = await admin
      .from('ai_conversations')
      .select('id')
      .eq('session_key', sessionKey)
      .order('created_at', { ascending: false })
      .limit(1);
    const existingId = existing.data?.[0]?.id as string | undefined;
    if (existingId) {
      const updated = await admin.from('ai_conversations').update(payload).eq('id', existingId);
      if (updated.error && /page_path|summary/i.test(updated.error.message)) {
        await admin
          .from('ai_conversations')
          .update({
            channel: payload.channel,
            language: payload.language,
            session_key: payload.session_key,
            locale: payload.locale,
            messages: payload.messages,
            qualification: payload.qualification,
            updated_at: payload.updated_at
          })
          .eq('id', existingId);
      }
      return;
    }
    const inserted = await admin.from('ai_conversations').insert(payload);
    if (inserted.error && /page_path|summary/i.test(inserted.error.message)) {
      await admin.from('ai_conversations').insert({
        channel: payload.channel,
        language: payload.language,
        session_key: payload.session_key,
        locale: payload.locale,
        messages: payload.messages,
        qualification: payload.qualification,
        updated_at: payload.updated_at
      });
    }
  } catch (error) {
    console.error('[assistant-persist]', error);
  }
}

/** Sérialise un UIMessage pour la table ai_conversations (texte + marqueurs d'outils). */
function compactUIMessage(message: TivelaUIMessage): { role: string; content: string } {
  const chunks: string[] = [];
  for (const part of message.parts ?? []) {
    if (part.type === 'text') chunks.push((part as { text: string }).text);
    else if (String(part.type).startsWith('tool-')) chunks.push(`[outil:${String(part.type).slice(5)}]`);
  }
  return { role: message.role, content: chunks.join('\n').slice(0, 6000) };
}

/**
 * Contexte copilote : vide pour le site public ; pour un workspace
 * authentifié, le rôle + quelques chiffres réels du compte.
 */
async function buildCopilotContext(req: Request, body: unknown): Promise<string> {
  const workspaceRole = (body as { workspaceRole?: unknown })?.workspaceRole;
  if (typeof workspaceRole !== 'string' || !workspaceRole) return '';
  const actor = await resolveActor(req).catch(() => null);
  if (!actor || actor.mode !== 'live') return '';
  const framing = copilotRoleFraming(actor.role);
  if (!framing) return '';
  const counts = await copilotCounts({ userId: actor.userId, role: actor.role, agencyId: actor.agencyId });
  // Étapes d'activation réelles du rôle, dans la langue de la conversation :
  // le copilote doit guider l'activation (checklist de l'espace), jamais
  // refuser ces questions comme du paramétrage de compte.
  const bodyLocale = (body as { locale?: unknown })?.locale;
  const onboardingLocale = bodyLocale === 'en' || bodyLocale === 'ar' ? bodyLocale : 'fr';
  const steps = onboardingStepsForRole(actor.role)
    .map((step) => `- ${step.label[onboardingLocale]}`)
    .join('\n');
  const activation = steps
    ? `S'il demande comment activer ou prendre en main son espace, guide-le avec ses étapes d'activation (affichées en haut de son espace) :\n${steps}`
    : '';
  return ['## MODE COPILOTE', framing, counts, activation, 'Oriente vers les sections de son espace plutôt que vers les pages publiques quand c’est plus utile.'].filter(Boolean).join('\n');
}

export async function POST(req: Request) {
  if (await rateLimitedDurable(`assistant:${clientIp(req)}`, 20, 10 * 60 * 1000)) {
    return NextResponse.json({ error: 'rate_limited' }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }

  const sessionKey = sessionHash({ ip: clientIp(req), ua: req.headers.get('user-agent') });
  const bodyLocale = (body as { locale?: unknown })?.locale;
  const locale: AssistantLocale = bodyLocale === 'en' || bodyLocale === 'ar' ? bodyLocale : 'fr';
  const ctx = { locale, channel: 'web' as const, sessionKey };

  if (isV2Body(body)) {
    const messages = sanitizeUIMessages((body as { messages: UIMessage[] }).messages);
    if (messages.length === 0) return NextResponse.json({ error: 'invalid_body' }, { status: 400 });
    const last = lastUserText(messages);

    if (looksLikeInjection(last)) {
      await logAssistantEvent({ channel: 'web', sessionKey, locale, event: 'blocked_injection' });
      return textOnlyStream(INJECTION_REFUSAL[locale]);
    }

    if (!gatewayAvailable()) {
      const { runConcierge } = await import('@/lib/chat-engine');
      const fallback = await runConcierge(flattenToTurns(messages));
      await logAssistantEvent({ channel: 'web', sessionKey, locale, event: 'fallback_no_gateway' });
      return textOnlyStream(fallback.reply);
    }

    // Mode copilote : requête authentifiée depuis un workspace — le modèle
    // reçoit le rôle et quelques chiffres réels du compte.
    const copilotSystem = await buildCopilotContext(req, body);
    const page = sanitizePageContext((body as { page?: unknown }).page ?? { path: (body as { path?: unknown }).path });
    const intent = sanitizeVisitorIntent((body as { intent?: unknown }).intent);

    try {
      const result = await streamAssistantUI(messages, ctx, copilotSystem, page, intent);
      await logAssistantEvent({ channel: 'web', sessionKey, locale, event: 'stream_start' });
      return result.toUIMessageStreamResponse({
        onError: (error) => {
          console.error('[assistant-stream]', error);
          return 'assistant_unavailable';
        },
        onFinish: async ({ messages: finalMessages, isAborted }) => {
          const reply = finalMessages
            .filter((message) => message.role === 'assistant')
            .at(-1);
          const tools = (reply?.parts ?? [])
            .filter((part) => String(part.type).startsWith('tool-'))
            .map((part) => String(part.type).slice(5));
          const text = (reply?.parts ?? [])
            .filter((part): part is { type: 'text'; text: string } => part.type === 'text')
            .map((part) => part.text)
            .join('\n');
          if (!isAborted) {
            await persistConversation(
              sessionKey,
              locale,
              messages.map(compactUIMessage),
              text || '[outil]',
              tools,
              { pagePath: page.path, summary: text.slice(0, 400) }
            );
          }
          await logAssistantEvent({
            channel: 'web',
            sessionKey,
            locale,
            event: 'stream_finish',
            detail: { tools, aborted: isAborted }
          });
        }
      });
    } catch (error) {
      console.error('[assistant-stream]', error);
      const { runConcierge } = await import('@/lib/chat-engine');
      const fallback = await runConcierge(flattenToTurns(messages));
      return textOnlyStream(fallback.reply);
    }
  }

  const parsed = LegacyBodySchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'invalid_body' }, { status: 400 });

  const messages = parsed.data.messages.map((item) => ({ ...item, content: sanitizeUserText(item.content) }));
  const last = [...messages].reverse().find((item) => item.role === 'user')?.content ?? '';

  if (looksLikeInjection(last) || !gatewayAvailable() || parsed.data.stream === false) {
    const result = await runAssistantText(messages, ctx);
    await persistConversation(sessionKey, parsed.data.locale, messages, result.text);
    return NextResponse.json(result);
  }

  try {
    const result = streamAssistant(messages, ctx);
    await logAssistantEvent({ channel: 'web', sessionKey, locale: parsed.data.locale, event: 'stream_start' });
    return result.toTextStreamResponse();
  } catch (error) {
    console.error('[assistant-stream]', error);
    const result = await runAssistantText(messages, ctx);
    return NextResponse.json(result);
  }
}
