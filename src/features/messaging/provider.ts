import { getSupabaseAdmin } from '@/lib/data';
import { whatsappChannelEnabled, whatsappProviderName, type WhatsAppProviderName } from './flag';

export interface WhatsAppSendResult {
  ok: boolean;
  skipped: boolean;
  id?: string;
  error?: string;
}

async function logOutbound(input: {
  phone: string;
  provider: WhatsAppProviderName;
  kind: 'session' | 'template';
  template?: string;
  status: string;
  id?: string;
  error?: string;
}) {
  const admin = getSupabaseAdmin();
  if (!admin) return;
  await admin.from('whatsapp_outbound').insert({
    phone: input.phone,
    provider: input.provider,
    kind: input.kind,
    template_name: input.template ?? null,
    status: input.status,
    provider_message_id: input.id ?? null,
    error: input.error ?? null
  });
}

export async function sendWhatsAppText(to: string, body: string): Promise<WhatsAppSendResult> {
  if (!whatsappChannelEnabled()) return { ok: false, skipped: true };
  const provider = whatsappProviderName();
  try {
    if (provider === 'twilio') {
      const sid = process.env.TWILIO_ACCOUNT_SID as string;
      const token = process.env.TWILIO_AUTH_TOKEN as string;
      const from = process.env.TWILIO_WHATSAPP_FROM as string;
      const auth = Buffer.from(`${sid}:${token}`).toString('base64');
      const params = new URLSearchParams({ To: to.startsWith('whatsapp:') ? to : `whatsapp:+${to.replace(/\D/g, '')}`, From: from, Body: body });
      const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
        method: 'POST',
        headers: { Authorization: `Basic ${auth}`, 'Content-Type': 'application/x-www-form-urlencoded' },
        body: params
      });
      const json = (await res.json().catch(() => ({}))) as { sid?: string; message?: string };
      await logOutbound({ phone: to, provider, kind: 'session', status: res.ok ? 'sent' : 'error', id: json.sid, error: json.message });
      return { ok: res.ok, skipped: false, id: json.sid, error: json.message };
    }

    const phoneId = process.env.WHATSAPP_PHONE_ID as string;
    const token = process.env.WHATSAPP_TOKEN as string;
    const res = await fetch(`https://graph.facebook.com/v21.0/${phoneId}/messages`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: to.replace(/\D/g, ''),
        type: 'text',
        text: { body }
      })
    });
    const json = (await res.json().catch(() => ({}))) as { messages?: { id?: string }[]; error?: { message?: string } };
    await logOutbound({
      phone: to,
      provider,
      kind: 'session',
      status: res.ok ? 'sent' : 'error',
      id: json.messages?.[0]?.id,
      error: json.error?.message
    });
    return { ok: res.ok, skipped: false, id: json.messages?.[0]?.id, error: json.error?.message };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'send_failed';
    await logOutbound({ phone: to, provider, kind: 'session', status: 'error', error: message });
    return { ok: false, skipped: false, error: message };
  }
}

export async function sendWhatsAppTemplate(input: {
  to: string;
  name: string;
  language: 'fr' | 'en' | 'ar';
  bodyParams: string[];
}): Promise<WhatsAppSendResult> {
  if (!whatsappChannelEnabled()) return { ok: false, skipped: true };
  const provider = whatsappProviderName();
  const lang = input.language === 'ar' ? 'ar' : input.language === 'en' ? 'en' : 'fr';

  try {
    if (provider === 'twilio') {
      const sid = process.env.TWILIO_ACCOUNT_SID as string;
      const token = process.env.TWILIO_AUTH_TOKEN as string;
      const from = process.env.TWILIO_WHATSAPP_FROM as string;
      const contentSid = process.env[`TWILIO_TEMPLATE_${input.name.toUpperCase()}`];
      if (!contentSid) return { ok: false, skipped: true, error: 'missing_twilio_template' };
      const auth = Buffer.from(`${sid}:${token}`).toString('base64');
      const params = new URLSearchParams({
        To: input.to.startsWith('whatsapp:') ? input.to : `whatsapp:+${input.to.replace(/\D/g, '')}`,
        From: from,
        ContentSid: contentSid,
        ContentVariables: JSON.stringify(Object.fromEntries(input.bodyParams.map((value, index) => [String(index + 1), value])))
      });
      const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
        method: 'POST',
        headers: { Authorization: `Basic ${auth}`, 'Content-Type': 'application/x-www-form-urlencoded' },
        body: params
      });
      const json = (await res.json().catch(() => ({}))) as { sid?: string; message?: string };
      await logOutbound({
        phone: input.to,
        provider,
        kind: 'template',
        template: input.name,
        status: res.ok ? 'sent' : 'error',
        id: json.sid,
        error: json.message
      });
      return { ok: res.ok, skipped: false, id: json.sid, error: json.message };
    }

    const phoneId = process.env.WHATSAPP_PHONE_ID as string;
    const token = process.env.WHATSAPP_TOKEN as string;
    const res = await fetch(`https://graph.facebook.com/v21.0/${phoneId}/messages`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: input.to.replace(/\D/g, ''),
        type: 'template',
        template: {
          name: input.name,
          language: { code: lang },
          components: [
            {
              type: 'body',
              parameters: input.bodyParams.map((text) => ({ type: 'text', text }))
            }
          ]
        }
      })
    });
    const json = (await res.json().catch(() => ({}))) as { messages?: { id?: string }[]; error?: { message?: string } };
    await logOutbound({
      phone: input.to,
      provider,
      kind: 'template',
      template: input.name,
      status: res.ok ? 'sent' : 'error',
      id: json.messages?.[0]?.id,
      error: json.error?.message
    });
    return { ok: res.ok, skipped: false, id: json.messages?.[0]?.id, error: json.error?.message };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'send_failed';
    await logOutbound({ phone: input.to, provider, kind: 'template', template: input.name, status: 'error', error: message });
    return { ok: false, skipped: false, error: message };
  }
}
