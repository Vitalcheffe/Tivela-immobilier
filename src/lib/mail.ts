/**
 * E-mails transactionnels via Resend.
 * Sans RESEND_API_KEY, chaque envoi est un no-op : l'appelant continue.
 * Chaque texte brut est automatiquement habillé en HTML responsive (voir email-template.ts).
 */

import { emailHtml } from './email-template';
import { dashboardPathForRole } from './auth-access';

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

export async function sendWelcomeEmail(input: {
  to: string;
  name?: string | null;
  role?: string | null;
  locale?: 'fr' | 'en' | 'ar';
}): Promise<MailResult> {
  const locale = input.locale ?? 'fr';
  const role = input.role ?? 'buyer';
  const path = dashboardPathForRole(role);
  const marketRole = ['buyer', 'seller', 'agent', 'agency_owner', 'agency_member', 'developer'].includes(role);
  const ctaUrl = marketRole && !path.startsWith('/admin')
    ? `https://tivela.ma/${locale}${path}`
    : 'https://tivela.ma/fr/login';

  const subject =
    locale === 'ar' ? 'مرحبًا بك على تيفيلا عقارات' : locale === 'en' ? 'Welcome to Tivela Immobilier' : 'Bienvenue sur Tivela Immobilier';
  const ctaLabel =
    locale === 'ar' ? 'افتح مساحتي' : locale === 'en' ? 'Open my workspace' : 'Ouvrir mon espace';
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

  const firstLine: Record<string, Record<'fr' | 'en' | 'ar', string>> = {
    buyer: {
      fr: 'Votre compte est actif : prix de vos quartiers, alertes et financement vous attendent — votre première visite peut être organisée depuis votre espace.',
      en: 'Your account is active: neighbourhood prices, alerts and financing are waiting — your first visit can be arranged right from your workspace.',
      ar: 'حسابك مفعّل: أسعار أحيائك والتنبيهات والتمويل في انتظارك — يمكن تنظيم زيارتك الأولى من مساحتك.'
    },
    seller: {
      fr: 'Votre compte est actif : estimez votre bien, publiez votre annonce et recevez les propositions des agents, tout se suit depuis votre espace.',
      en: 'Your account is active: estimate your home, publish your listing and receive agent proposals — all tracked from your workspace.',
      ar: 'حسابك مفعّل: قدّر عقارك وانشر إعلانك واستلم عروض الوكلاء — كل ذلك يُتابَع من مساحتك.'
    },
    agent: {
      fr: 'Votre compte est actif : publiez vos annonces et vos créneaux de visite, et gardez une longueur d’avance sur chaque lead.',
      en: 'Your account is active: publish your listings and visit slots, and stay ahead of every lead.',
      ar: 'حسابك مفعّل: انشر إعلاناتك ومواعيد زياراتك، وابقَ متقدمًا على كل عميل محتمل.'
    },
    agency_owner: {
      fr: 'Votre agence est créée : invitez vos agents, publiez vos annonces et pilotez votre équipe depuis votre cockpit.',
      en: 'Your agency is created: invite your agents, publish your listings and run your team from your cockpit.',
      ar: 'واجهتك جاهزة: ادعُ وكلاءك وانشر إعلاناتك وقُد فريقك من لوحة القيادة.'
    },
    developer: {
      fr: 'Votre compte promoteur est actif : créez votre programme et importez votre brochure — le catalogue IA s’occupe du reste.',
      en: 'Your developer account is active: create your programme and import your brochure — the AI catalogue does the rest.',
      ar: 'حسابك كمطور مفعّل: أنشئ مشروعك واستورد كتيّبك — والكتالوج الذكي يتولى الباقي.'
    }
  };
  const line = firstLine[role]?.[locale] ?? firstLine.buyer[locale];
  const sign = locale === 'ar' ? 'فريق تيفيلا' : locale === 'en' ? 'The Tivela team' : 'L’équipe Tivela';
  const disclaimer =
    locale === 'ar'
      ? 'تبقى الأسعار والعوائد المعروضة استرشادية.'
      : locale === 'en'
        ? 'Displayed prices and yields remain indicative.'
        : 'Les prix et rendements affichés restent indicatifs.';

  return sendMail({
    to: input.to,
    subject,
    locale,
    ctaLabel,
    text: [hello, '', line, '', ctaUrl, '', disclaimer, '', sign].join('\n')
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
