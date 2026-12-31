/**
 * E-mails transactionnels via Resend.
 * Sans RESEND_API_KEY, chaque envoi est un no-op : l'appelant continue.
 * Chaque texte brut est automatiquement habillé en HTML responsive (voir email-template.ts).
 */

import { emailHtml } from './email-template';

export interface MailAttachment {
  filename: string;
  content: string;
  contentType?: string;
}

export interface MailMessage {
  to: string | string[];
  subject: string;
  text: string;
  html?: string;
  locale?: 'fr' | 'en' | 'ar';
  /** Libellé du bouton lorsque le texte contient une URL seule sur une ligne. */
  ctaLabel?: string;
  attachments?: MailAttachment[];
}

export interface MailResult {
  sent: boolean;
  skipped: boolean;
}

type MailTransport = (message: MailMessage, apiKey: string, from: string) => Promise<boolean>;

const defaultTransport: MailTransport = async (message, apiKey, from) => {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from,
      to: message.to,
      subject: message.subject,
      text: message.text,
      html: message.html,
      attachments: message.attachments?.map((file) => ({
        filename: file.filename,
        content: file.content,
        content_type: file.contentType
      }))
    })
  });
  if (!res.ok) console.error('[mail] Resend status', res.status);
  return res.ok;
};

let transport: MailTransport = defaultTransport;

export function setMailTransportForTests(next: MailTransport | null): void {
  transport = next ?? defaultTransport;
}

export function mailFromAddress(): string {
  return process.env.RESEND_FROM?.trim() || 'Tivela Immobilier <noreply@tivela.ma>';
}

export function adminNotifyEmail(): string | null {
  const value = process.env.NOTIFY_EMAIL?.trim();
  return value || null;
}

export async function sendMail(message: MailMessage): Promise<MailResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const recipients = (Array.isArray(message.to) ? message.to : [message.to])
    .map((item) => item.trim())
    .filter(Boolean);
  if (!apiKey || recipients.length === 0) {
    return { sent: false, skipped: true };
  }
  try {
    const html = message.html ?? emailHtml({ subject: message.subject, text: message.text, locale: message.locale, ctaLabel: message.ctaLabel });
    const ok = await transport({ ...message, to: recipients, html }, apiKey, mailFromAddress());
    return { sent: ok, skipped: false };
  } catch (error) {
    console.error('[mail] Resend error', error);
    return { sent: false, skipped: false };
  }
}

export async function sendWelcomeEmail(input: { to: string; name?: string | null }): Promise<MailResult> {
  const hello = input.name?.trim() ? `Bonjour ${input.name.trim()},` : 'Bonjour,';
  return sendMail({
    to: input.to,
    subject: 'Bienvenue sur Tivela Immobilier',
    text: [
      hello,
      '',
      'Votre compte Tivela est actif. Vous pouvez ouvrir votre espace depuis https://tivela.ma/fr/login.',
      '',
      'Les prix et rendements affichés restent indicatifs.',
      '',
      'L’équipe Tivela'
    ].join('\n')
  });
}

export async function sendAgencyInviteEmail(input: {
  to: string;
  orgName: string;
  kind: 'agency' | 'developer' | 'staff';
}): Promise<MailResult> {
  const label = input.kind === 'staff' ? 'collaborateur' : input.kind === 'developer' ? 'promoteur' : 'agence';
  return sendMail({
    to: input.to,
    subject: `Invitation Tivela — ${input.orgName}`,
    text: [
      'Bonjour,',
      '',
      `Un accès ${label} a été préparé pour ${input.orgName}.`,
      'Ouvrez l’e-mail d’invitation Supabase pour définir votre mot de passe, puis connectez-vous sur https://tivela.ma/fr/login.',
      '',
      'Si vous n’attendiez pas cette invitation, ignorez ce message.',
      '',
      'L’équipe Tivela'
    ].join('\n')
  });
}
