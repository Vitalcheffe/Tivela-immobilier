import { NextResponse } from 'next/server';
import { runConcierge } from '@/lib/chat-engine';
import { saveLead } from '@/lib/leads';
import { verifyWhatsAppSignature } from '@/lib/whatsapp-signature';

export const runtime = 'nodejs';

/**
 * Webhook WhatsApp Business Cloud API.
 *
 * - GET  : vérification du webhook (hub.challenge) par Meta.
 * - POST : messages entrants → concierge IA Tivela (FR/EN/AR) → qualification
 *          → lead score → réponse envoyée via Graph API → alerte équipe.
 *
 * Configuration Meta : callback URL = {NEXT_PUBLIC_SITE_URL}/api/whatsapp/webhook
 * Variables requises : WHATSAPP_VERIFY_TOKEN, WHATSAPP_APP_SECRET,
 * WHATSAPP_TOKEN, WHATSAPP_PHONE_ID. Sans secret, POST est refusé.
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
        phone_number_id?: string;
      };
    }[];
  }[];
}

export async function POST(req: Request) {
  const raw = await req.text();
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
    // Statuts de livraison et autres événements — ACK silencieux
    return NextResponse.json({ ok: true });
  }

  const from = message.from;
  const text = message.text.body;

  // 1. Réponse du concierge (base réelle + qualification + lead score)
  const result = await runConcierge([{ role: 'user', content: text }]);

  // 2. Persistance du lead (score ≥ 25)
  if (result.signals.lead_score >= 25) {
    void saveLead({
      phone: from,
      interest: text.slice(0, 180),
      source: 'whatsapp',
      language: result.language,
      lead_score: result.signals.lead_score,
      summary: result.summary,
      signals: result.signals
    });
  }

  // 3. Envoi de la réponse via Graph API (si configurée)
  const token = process.env.WHATSAPP_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_ID;
  let delivered = false;
  if (token && phoneId) {
    try {
      const res = await fetch(`https://graph.facebook.com/v21.0/${phoneId}/messages`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: from,
          type: 'text',
          text: { body: result.reply }
        }),
        signal: AbortSignal.timeout(10_000)
      });
      delivered = res.ok;
      if (!res.ok) console.error('[whatsapp] send failed', res.status, await res.text());
    } catch (e) {
      console.error('[whatsapp] send error', e);
    }
  }

  return NextResponse.json({ ok: true, language: result.language, score: result.signals.lead_score, delivered });
}
