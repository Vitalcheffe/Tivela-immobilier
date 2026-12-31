import { NextResponse } from 'next/server';
import { verifyWhatsAppSignature } from '@/lib/whatsapp-signature';
import { getSupabaseAdmin } from '@/lib/data';
import { detectAssistantLocale } from '@/features/assistant/language';
import { runAssistantText } from '@/features/assistant/run';
import { logAssistantEvent } from '@/features/assistant/log';
import { whatsappChannelEnabled, whatsappProviderName } from '@/features/messaging/flag';
import { sendWhatsAppText } from '@/features/messaging/provider';
import { verifyTwilioSignature } from '@/features/messaging/twilio-signature';

export const runtime = 'nodejs';

/**
 * Webhook WhatsApp — Meta Cloud API ou Twilio.
 * Canal désactivé sans WHATSAPP_CHANNEL_ENABLED=true et clés provider.
 */

export async function GET(req: Request) {
  const url = new URL(req.url);
  const mode = url.searchParams.get('hub.mode');
  const token = url.searchParams.get('hub.verify_token');
  const challenge = url.searchParams.get('hub.challenge');
  const expected = process.env.WHATSAPP_VERIFY_TOKEN;

  if (mode === 'subscribe' && expected && token && token === expected) {
    return new NextResponse(challenge ?? '', { status: 200 });
  }
  return new NextResponse('forbidden', { status: 403 });
}

interface WaMessage {
  from?: string;
  text?: { body?: string };
  type?: string;
}

interface WaPayload {
  entry?: {
    changes?: {
      value?: {
        messages?: WaMessage[];
      };
    }[];
  }[];
}

export async function POST(req: Request) {
  const provider = whatsappProviderName();
  const raw = await req.text();

  if (provider === 'twilio') {
    const params = Object.fromEntries(new URLSearchParams(raw).entries());
    const url = `${process.env.NEXT_PUBLIC_SITE_URL || 'https://tivela.ma'}/api/whatsapp/webhook`;
    if (!verifyTwilioSignature({ url, params, header: req.headers.get('x-twilio-signature'), token: process.env.TWILIO_AUTH_TOKEN })) {
      return NextResponse.json({ error: 'bad_signature' }, { status: 401 });
    }
    if (!whatsappChannelEnabled()) return NextResponse.json({ ok: true, disabled: true });
    const from = (params.From || '').replace(/^whatsapp:/, '');
    const text = params.Body || '';
    if (!from || !text) return NextResponse.json({ ok: true });
    return handleInbound(from, text);
  }

  if (!verifyWhatsAppSignature(raw, req.headers.get('x-hub-signature-256'), process.env.WHATSAPP_APP_SECRET)) {
    return NextResponse.json({ error: 'bad_signature' }, { status: 401 });
  }

  let payload: WaPayload;
  try {
    payload = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }

  const message = payload.entry?.[0]?.changes?.[0]?.value?.messages?.[0];
  if (!message?.from || !message.text?.body) {
    return NextResponse.json({ ok: true });
  }
  if (!whatsappChannelEnabled()) return NextResponse.json({ ok: true, disabled: true });
  return handleInbound(message.from, message.text.body);
}

async function handleInbound(from: string, text: string) {
  const locale = detectAssistantLocale(text, 'fr');
  const sessionKey = `wa:${from}`;
  const history = await loadHistory(sessionKey, text);
  const result = await runAssistantText(history, { locale, channel: 'whatsapp', sessionKey, phone: from });
  await saveHistory(sessionKey, locale, [...history, { role: 'assistant', content: result.text }]);
  const delivered = await sendWhatsAppText(from, result.text);
  await logAssistantEvent({
    channel: 'whatsapp',
    sessionKey,
    locale: result.locale,
    event: 'inbound',
    detail: { engine: result.engine, delivered: delivered.ok }
  });
  return NextResponse.json({ ok: true, language: result.locale, delivered: delivered.ok, engine: result.engine });
}

async function loadHistory(sessionKey: string, text: string) {
  const admin = getSupabaseAdmin();
  if (!admin) return [{ role: 'user' as const, content: text }];
  const { data } = await admin
    .from('ai_conversations')
    .select('messages')
    .eq('session_key', sessionKey)
    .order('updated_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  const previous = Array.isArray(data?.messages)
    ? (data?.messages as { role: 'user' | 'assistant'; content: string }[]).filter((item) => item.role && item.content)
    : [];
  return [...previous.slice(-12), { role: 'user' as const, content: text }];
}

async function saveHistory(sessionKey: string, locale: string, messages: { role: 'user' | 'assistant'; content: string }[]) {
  const admin = getSupabaseAdmin();
  if (!admin) return;
  const existing = await admin.from('ai_conversations').select('id').eq('session_key', sessionKey).maybeSingle();
  if (existing.data?.id) {
    await admin
      .from('ai_conversations')
      .update({ messages, language: locale, locale, updated_at: new Date().toISOString(), lead_phone: sessionKey.replace(/^wa:/, '') })
      .eq('id', existing.data.id);
    return;
  }
  await admin.from('ai_conversations').insert({
    channel: 'whatsapp',
    language: locale,
    locale,
    session_key: sessionKey,
    lead_phone: sessionKey.replace(/^wa:/, ''),
    messages
  });
}
