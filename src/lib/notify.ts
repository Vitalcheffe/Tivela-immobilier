/**
 * Notifications lead — admin, et agence ou agent lorsqu’une affectation existe.
 * Resend si RESEND_API_KEY est défini ; sinon log serveur, sans bloquer l’enregistrement.
 */

import { getSupabaseAdmin } from './data';
import { adminNotifyEmail, sendMail } from './mail';

export interface LeadAlert {
  name?: string | null;
  phone?: string | null;
  email?: string | null;
  score: number;
  source: string;
  interest?: string | null;
  summary?: string;
  assignedAgencyId?: string | null;
  assignedUserId?: string | null;
}

function leadLines(lead: LeadAlert): string[] {
  return [
    `Nouveau lead Tivela — score ${lead.score}/100`,
    `Source : ${lead.source}`,
    lead.name ? `Nom : ${lead.name}` : null,
    lead.phone ? `Téléphone / WhatsApp : ${lead.phone}` : null,
    lead.email ? `Email : ${lead.email}` : null,
    lead.interest ? `Intérêt : ${lead.interest}` : null,
    lead.summary ? `Résumé concierge : ${lead.summary}` : null
  ].filter((line): line is string => Boolean(line));
}

async function assigneeEmails(lead: LeadAlert): Promise<string[]> {
  const admin = getSupabaseAdmin();
  if (!admin) return [];
  const emails = new Set<string>();

  if (lead.assignedUserId) {
    const { data } = await admin.from('user_profiles').select('email').eq('user_id', lead.assignedUserId).maybeSingle();
    if (typeof data?.email === 'string' && data.email.includes('@')) emails.add(data.email);
  }

  if (lead.assignedAgencyId) {
    const { data: agency } = await admin.from('agencies').select('owner_id').eq('id', lead.assignedAgencyId).maybeSingle();
    if (agency?.owner_id) {
      const { data: owner } = await admin.from('user_profiles').select('email').eq('user_id', agency.owner_id).maybeSingle();
      if (typeof owner?.email === 'string' && owner.email.includes('@')) emails.add(owner.email);
    }
  }

  return [...emails];
}

export async function sendLeadAlert(lead: LeadAlert): Promise<{ emailed: boolean }> {
  console.info('[lead]', JSON.stringify(lead));

  const recipients = new Set<string>();
  const adminTo = adminNotifyEmail();
  if (adminTo) recipients.add(adminTo);
  for (const email of await assigneeEmails(lead)) recipients.add(email);

  if (recipients.size === 0) return { emailed: false };

  // L'admin (boîte de notification) et l'agence / l'agent affecté n'ouvrent pas le même écran.
  const subject = `Lead ${lead.score}/100 — ${lead.source} — ${lead.name || lead.phone || 'prospect'}`;
  const body = leadLines(lead).join('\n');
  const assignees = [...recipients].filter((email) => email !== adminTo);
  let emailed = false;
  if (adminTo) {
    const result = await sendMail({
      to: adminTo,
      subject,
      text: `${body}\n\nhttps://tivela.ma/admin/leads\n\nRépondez sous 24 h pour respecter le SLA.`,
      ctaLabel: 'Voir le lead'
    });
    emailed = emailed || result.sent;
  }
  if (assignees.length > 0) {
    const result = await sendMail({
      to: assignees,
      subject,
      text: `${body}\n\nhttps://tivela.ma/fr/workspace/agence\n\nRépondez sous 24 h pour respecter le SLA.`,
      ctaLabel: 'Voir le lead'
    });
    emailed = emailed || result.sent;
  }
  return { emailed };
}
