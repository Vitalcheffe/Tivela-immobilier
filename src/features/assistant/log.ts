import { getSupabaseAdmin } from '@/lib/data';

export async function logAssistantEvent(input: {
  channel: 'web' | 'whatsapp';
  sessionKey?: string | null;
  locale?: string | null;
  event: string;
  detail?: Record<string, unknown>;
}): Promise<void> {
  const admin = getSupabaseAdmin();
  if (!admin) {
    console.info('[assistant]', input.event, JSON.stringify(input.detail ?? {}));
    return;
  }
  const { error } = await admin.from('assistant_logs').insert({
    channel: input.channel,
    session_key: input.sessionKey ?? null,
    locale: input.locale ?? null,
    event: input.event,
    detail: input.detail ?? {}
  });
  if (error) console.error('[assistant-log]', error.message);
}
