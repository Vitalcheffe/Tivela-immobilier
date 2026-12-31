/**
 * Habillage HTML des e-mails transactionnels Tivela.
 * Chaque e-mail part d'un texte brut ; ce module en fait une mise en page responsive
 * (fond ivoire, carte blanche, bouton encre) sans image externe, avec le texte brut
 * conservé comme alternative.
 */

export interface EmailHtmlInput {
  subject: string;
  text: string;
  /** Lien mis en avant (bouton). Sinon, la première URL seule sur une ligne devient le bouton. */
  cta?: { href: string; label: string };
  locale?: 'fr' | 'en' | 'ar';
  /** Libellé du bouton quand l'URL est détectée dans le texte. */
  ctaLabel?: string;
}

const SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
const INK = '#111111';
const MUTED = '#5C5852';
const LINE = '#E5E1D8';
const CANVAS = '#FAF9F6';

const FOOTER = {
  fr: { tagline: 'Maroc ↔ Émirats arabes unis', note: 'Les prix et rendements affichés restent indicatifs.', site: 'tivela.ma' },
  en: { tagline: 'Morocco ↔ United Arab Emirates', note: 'Displayed prices and yields remain indicative.', site: 'tivela.ma' },
  ar: { tagline: 'المغرب ↔ الإمارات العربية المتحدة', note: 'تبقى الأسعار والعوائد المعروضة استرشادية.', site: 'tivela.ma' }
} as const;

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

const URL_LINE = /^https:\/\/[^\s]+$/;
const URL_IN_TEXT = /(https:\/\/[A-Za-z0-9./?=_&%#:-]+)/g;

/** Les adresses déjà échappées deviennent des liens (couleur encre, soulignées). */
function linkify(escaped: string): string {
  return escaped.replace(URL_IN_TEXT, (url) => `<a href="${url}" style="color:${INK};text-decoration:underline;">${url}</a>`);
}

export function emailHtml(input: EmailHtmlInput): string {
  const locale = input.locale ?? 'fr';
  const foot = FOOTER[locale] ?? FOOTER.fr;
  const dir = locale === 'ar' ? 'rtl' : 'ltr';
  const paragraphs: string[] = [];
  let button = input.cta ?? null;

  for (const block of input.text.split(/\n{2,}/)) {
    const lines = block.split('\n').map((line) => line.trim()).filter(Boolean);
    if (lines.length === 0) continue;
    if (!button && lines.length === 1 && URL_LINE.test(lines[0])) {
      button = { href: lines[0], label: input.ctaLabel ?? (locale === 'ar' ? 'فتح الرابط' : locale === 'en' ? 'Open' : 'Ouvrir') };
      continue;
    }
    paragraphs.push(`<p style="margin:0 0 14px;font-size:15px;line-height:1.6;color:#3B3833;">${lines.map((line) => linkify(escapeHtml(line))).join('<br>')}</p>`);
  }

  const cta = button
    ? `<table role="presentation" cellspacing="0" cellpadding="0" style="margin:6px 0 20px;"><tr><td style="background:${INK};border-radius:999px;"><a href="${escapeHtml(button.href)}" style="display:inline-block;padding:14px 26px;color:#ffffff;text-decoration:none;font-size:14px;font-weight:600;font-family:${SANS};">${escapeHtml(button.label)}</a></td></tr></table>`
    : '';

  return `<!doctype html>
<html lang="${locale}" dir="${dir}">
<body style="margin:0;padding:0;background:${CANVAS};">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:${CANVAS};padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#ffffff;border:1px solid ${LINE};border-radius:20px;">
          <tr>
            <td style="padding:32px 32px 8px;font-family:${SANS};color:${INK};">
              <p style="margin:0 0 18px;font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:${MUTED};font-weight:600;">Tivela Immobilier</p>
              <h1 style="margin:0 0 16px;font-size:22px;line-height:1.3;font-weight:600;">${escapeHtml(input.subject.replace(/\s*[—|]\s*Tivela(\s*Immobilier)?\s*$/i, ''))}</h1>
              ${paragraphs.join('\n              ')}
              ${cta}
            </td>
          </tr>
          <tr>
            <td style="padding:0 32px 28px;font-family:${SANS};font-size:12px;line-height:1.6;color:${MUTED};">
              ${escapeHtml(foot.note)}<br>
              <a href="https://tivela.ma" style="color:${INK};text-decoration:none;font-weight:600;">${foot.site}</a> · ${escapeHtml(foot.tagline)}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
