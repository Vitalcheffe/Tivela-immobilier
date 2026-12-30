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
