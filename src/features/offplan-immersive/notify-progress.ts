import type { SupabaseClient } from '@supabase/supabase-js';
import { pushNotification } from '@/lib/notifications';
import { sendMail } from '@/lib/mail';

export async function notifyProgressWatchers(
  admin: SupabaseClient,
  input: { projectId: string; slug: string; title: string; progressPct: number; developerUserId: string }
): Promise<void> {
  const { data: watchers } = await admin
    .from('programme_watchers')
    .select('email, user_id, locale')
    .eq('project_id', input.projectId);

  const { data: leads } = await admin
    .from('leads')
    .select('email, assigned_user_id')
    .eq('interest_property', input.slug);

  const emails = new Set<string>();
  for (const row of watchers ?? []) {
    if (row.user_id) {
      await pushNotification({
        userId: row.user_id,
        kind: 'programme_progress',
        title: `${input.title} · ${input.progressPct}%`,
        body: 'Nouvelle mise à jour de chantier.',
        href: `/programmes/${input.slug}`,
        email: row.email
      });
    } else if (row.email) {
      emails.add(String(row.email).toLowerCase());
    }
  }
  for (const lead of leads ?? []) {
    if (lead.email) emails.add(String(lead.email).toLowerCase());
    if (lead.assigned_user_id) {
      await pushNotification({
        userId: lead.assigned_user_id,
        kind: 'programme_progress',
        title: `${input.title} · ${input.progressPct}%`,
        href: `/programmes/${input.slug}`
      });
    }
  }

  await pushNotification({
    userId: input.developerUserId,
    kind: 'programme_progress',
    title: `${input.title} · ${input.progressPct}%`,
    href: `/workspace/promoteur`
  });

  for (const email of emails) {
    await sendMail({
      to: email,
      subject: `${input.title} — chantier ${input.progressPct}%`,
      text: `Le programme ${input.title} a une nouvelle mise à jour de chantier (${input.progressPct}%).\nhttps://tivela.ma/fr/programmes/${input.slug}`
    });
  }
}
