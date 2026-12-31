import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sendAgencyInviteEmail, sendMail, sendWelcomeEmail, setMailTransportForTests } from './mail.ts';

test('transactional mail is a no-op without RESEND_API_KEY', async () => {
  const previous = process.env.RESEND_API_KEY;
  delete process.env.RESEND_API_KEY;
  let called = false;
  setMailTransportForTests(async () => {
    called = true;
    return true;
  });
  const result = await sendMail({ to: 'amina@example.com', subject: 'Test', text: 'Hello' });
  setMailTransportForTests(null);
  if (previous === undefined) delete process.env.RESEND_API_KEY;
  else process.env.RESEND_API_KEY = previous;
  assert.equal(result.skipped, true);
  assert.equal(result.sent, false);
  assert.equal(called, false);
});

test('welcome and agency invite send when Resend is configured', async () => {
  const previous = process.env.RESEND_API_KEY;
  process.env.RESEND_API_KEY = 're_test';
  const subjects: string[] = [];
  setMailTransportForTests(async (message) => {
    subjects.push(message.subject);
    return true;
  });
  const welcome = await sendWelcomeEmail({ to: 'amina@example.com', name: 'Amina' });
  const invite = await sendAgencyInviteEmail({ to: 'agence@example.com', orgName: 'Atlas', kind: 'agency' });
  setMailTransportForTests(null);
  if (previous === undefined) delete process.env.RESEND_API_KEY;
  else process.env.RESEND_API_KEY = previous;
  assert.equal(welcome.sent, true);
  assert.equal(invite.sent, true);
  assert.deepEqual(subjects, ['Bienvenue sur Tivela Immobilier', 'Invitation Tivela — Atlas']);
});

test('plain text is dressed as a responsive HTML email with a CTA button', async () => {
  const { emailHtml } = await import('./email-template.ts');
  const html = emailHtml({ subject: 'Nouveau lead Tivela — Villa <Anfa>', text: 'Bonjour Amine,\n\nUn lead <b>intelligent</b> vient d’arriver.\n\nhttps://tivela.ma/fr/workspace/agence?lead=1\n\nL’équipe Tivela' });
  assert.ok(html.startsWith('<!doctype html>'));
  assert.ok(html.includes('lang="fr"') && html.includes('dir="ltr"'));
  assert.ok(html.includes('Villa &lt;Anfa&gt;'));
  assert.ok(html.includes('&lt;b&gt;intelligent&lt;/b&gt;'));
  assert.ok(html.includes('href="https://tivela.ma/fr/workspace/agence?lead=1"'));
  assert.ok(html.includes('background:#ffffff') && html.includes('#FAF9F6'));
  assert.ok(!html.includes('<img'));
  const ar = emailHtml({ subject: 'دعوة', text: 'مرحبا', locale: 'ar' });
  assert.ok(ar.includes('dir="rtl"'));
});

test('every sent email carries an HTML version next to the plain text', async () => {
  const { sendMail, setMailTransportForTests } = await import('./mail.ts');
  const seen: Array<{ text?: string; html?: string }> = [];
  setMailTransportForTests(async (message) => { seen.push({ text: message.text, html: message.html }); return true; });
  const previous = process.env.RESEND_API_KEY;
  process.env.RESEND_API_KEY = 'test-key';
  try {
    await sendMail({ to: 'me@example.com', subject: 'Alerte lead', text: 'Un lead.\n\nhttps://tivela.ma/fr/workspace/agence' });
  } finally {
    if (previous === undefined) delete process.env.RESEND_API_KEY; else process.env.RESEND_API_KEY = previous;
    setMailTransportForTests(null);
  }
  assert.equal(seen.length, 1);
  assert.ok(seen[0].html?.includes('<!doctype html>'));
});
