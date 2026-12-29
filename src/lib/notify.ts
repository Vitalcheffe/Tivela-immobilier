/**
 * Notifications équipe — déclenchées à chaque nouveau lead qualifié.
 * Resend (email) si configuré ; sinon log serveur structuré.
 */

interface LeadAlert {
  name?: string | null;
  phone?: string | null;
  email?: string | null;
  score: number;
  source: string;
  interest?: string | null;
  summary?: string;
}

export async function sendLeadAlert(lead: LeadAlert): Promise<{ emailed: boolean }> {
  const lines = [
    `Nouveau lead Tivela — score ${lead.score}/100`,
    `Source : ${lead.source}`,
    lead.name ? `Nom : ${lead.name}` : null,
    lead.phone ? `Téléphone / WhatsApp : ${lead.phone}` : null,
    lead.email ? `Email : ${lead.email}` : null,
    lead.interest ? `Intérêt : ${lead.interest}` : null,
    lead.summary ? `Résumé concierge : ${lead.summary}` : null
  ].filter(Boolean);

  console.info('[lead]', JSON.stringify(lead));

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.NOTIFY_EMAIL;
  if (!apiKey || !to) return { emailed: false };

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: 'Tivela Concierge <concierge@tivela.ma>',
        to,
        subject: `Lead ${lead.score}/100 — ${lead.source} — ${lead.name || lead.phone || 'prospect'}`,
        text: lines.join('\n')
      })
    });
    return { emailed: res.ok };
  } catch (e) {
    console.error('[notify] Resend error', e);
    return { emailed: false };
  }
}
