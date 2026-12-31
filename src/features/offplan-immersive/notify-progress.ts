import type { SupabaseClient } from '@supabase/supabase-js';
import { pushNotification } from '@/lib/notifications';
import { sendMail } from '@/lib/mail';

export type MailLocale = 'fr' | 'en' | 'ar';

export interface ProgressMailInput {
  name: string | null;
  title: string;
  slug: string;
  progressPct: number;
  note: string | null;
  locale: MailLocale;
}

/** Contenu du mail « avancement chantier » — pur, localisé FR/EN/AR. */
export function progressMailContent(input: ProgressMailInput): { subject: string; text: string; url: string } {
  const { locale } = input;
  const url = `https://tivela.ma/${locale}/programmes/${input.slug}`;
  const subject =
    locale === 'ar'
      ? `${input.title} — الأشغال عند ${input.progressPct}%`
      : locale === 'en'
        ? `${input.title} — construction at ${input.progressPct}%`
        : `${input.title} — le chantier avance (${input.progressPct} %)`;
  const hello = input.name?.trim()
    ? locale === 'ar'
      ? `مرحبًا ${input.name.trim()}،`
      : locale === 'en'
        ? `Hello ${input.name.trim()},`
        : `Bonjour ${input.name.trim()},`
    : locale === 'ar'
      ? 'مرحبًا،'
      : locale === 'en'
        ? 'Hello,'
        : 'Bonjour,';
  const line =
    locale === 'ar'
      ? `وصلت نسبة إنجاز البرنامج الذي حجزت فيه إلى ${input.progressPct}%.`
      : locale === 'en'
        ? `Construction of the programme you reserved in has reached ${input.progressPct}%.`
        : `L’avancement du programme dans lequel vous avez réservé atteint ${input.progressPct} %.`;
  const note = input.note?.trim() ? `\n\n${input.note.trim()}` : '';
  const cta =
    locale === 'ar' ? 'شاهد تقدم الأشغال' : locale === 'en' ? 'See the construction progress' : 'Voir l’avancement du chantier';
  const sign = locale === 'ar' ? 'فريق تيفيلا' : locale === 'en' ? 'The Tivela team' : 'L’équipe Tivela';
  return {
    subject,
    text: `${hello}\n\n${line}${note}\n\n${cta} :\n${url}\n\n${sign}`,
    url
  };
}

export async function notifyProgressWatchers(
  admin: SupabaseClient,
  input: {
    projectId: string;
    slug: string;
    title: string;
    progressPct: number;
    developerUserId: string;
    note?: string | null;
  }
): Promise<{ watcherEmails: number; buyerEmails: number }> {
  const { data: watchers } = await admin
    .from('programme_watchers')
    .select('email, user_id, locale')
    .eq('project_id', input.projectId);

  const { data: leads } = await admin
    .from('leads')
    .select('email, assigned_user_id')
    .eq('interest_property', input.slug);

  // Acquéreurs réservataires (statuts actifs) : les personnes les plus
  // concernées par l'avancement du chantier — elles paient des échéances
  // sur un bien en construction, chaque update rassure (spec §5.4).
  const { data: reservations } = await admin
    .from('programme_reservations')
    .select('buyer_email, buyer_name, lead:leads(language)')
    .eq('project_id', input.projectId)
    .in('status', ['requested', 'option_48h', 'confirmed']);
  const reservationRows = (reservations ?? []) as Array<{
    buyer_email: string | null;
    buyer_name: string | null;
    lead: { language: string | null } | Array<{ language: string | null }> | null;
  }>;

  const emails = new Set<string>();
  const buyerMail = new Map<string, { name: string | null; locale: MailLocale }>();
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
  for (const reservation of reservationRows) {
    const email = reservation.buyer_email?.trim().toLowerCase();
    if (!email) continue;
    const lang = Array.isArray(reservation.lead) ? reservation.lead[0]?.language : reservation.lead?.language;
    // Un réservataire peut aussi être watcher/lead : on garde le mail
    // dédié acquéreur (plus précis) et on le retire du lot générique.
    emails.delete(email);
    buyerMail.set(email, { name: reservation.buyer_name ?? null, locale: lang === 'en' || lang === 'ar' ? lang : 'fr' });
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
  for (const [email, buyer] of buyerMail) {
    const mail = progressMailContent({
      name: buyer.name,
      title: input.title,
      slug: input.slug,
      progressPct: input.progressPct,
      note: input.note ?? null,
      locale: buyer.locale
    });
    await sendMail({ to: email, subject: mail.subject, text: mail.text });
  }

  return { watcherEmails: emails.size, buyerEmails: buyerMail.size };
}
