import { getSupabaseAdmin } from './data';
import { sendMail } from './mail';

export async function pushNotification(input: {
  userId: string;
  kind: string;
  title: string;
  body?: string | null;
  href?: string | null;
  email?: string | null;
}): Promise<void> {
  const admin = getSupabaseAdmin();
  if (admin) {
    const { error } = await admin.from('notifications').insert({
      user_id: input.userId,
      kind: input.kind,
      title: input.title,
      body: input.body ?? null,
      href: input.href ?? null
    });
    if (error && !/notifications|schema cache|does not exist/i.test(error.message)) {
      console.error('[notifications]', error.message);
    }
  }
  if (input.email) {
    await sendMail({
      to: input.email,
      subject: input.title,
      text: [input.body, input.href].filter(Boolean).join('\n')
    });
  }
}

export async function recordLeadEvent(input: {
  leadId: string;
  actorUserId?: string | null;
  kind: 'created' | 'status' | 'note' | 'assigned' | 'sla';
  fromStatus?: string | null;
  toStatus?: string | null;
  detail?: string | null;
}): Promise<void> {
  const admin = getSupabaseAdmin();
  if (!admin) return;
  const { error } = await admin.from('lead_events').insert({
    lead_id: input.leadId,
    actor_user_id: input.actorUserId ?? null,
    kind: input.kind,
    from_status: input.fromStatus ?? null,
    to_status: input.toStatus ?? null,
    detail: input.detail ?? null
  });
  if (error && !/lead_events|schema cache|does not exist/i.test(error.message)) {
    console.error('[lead_events]', error.message);
  }
}
