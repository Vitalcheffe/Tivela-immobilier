import { adminNotifyEmail, sendMail } from './mail';

export async function notifyListingState(input: {
  to?: string | null;
  title: string;
  state: 'submitted' | 'published' | 'rejected';
  reason?: string | null;
}): Promise<void> {
  const subject =
    input.state === 'published'
      ? `Publié — ${input.title}`
      : input.state === 'rejected'
        ? `À corriger — ${input.title}`
        : `En modération — ${input.title}`;
  const text = [
    input.state === 'published'
      ? 'Votre annonce est visible sur Tivela.'
      : input.state === 'rejected'
        ? `Votre annonce a été refusée. Motif : ${input.reason || 'non précisé'}.`
        : 'Votre annonce est en file de modération.',
    '',
    'Ouvrez votre espace sur https://tivela.ma/fr/login pour la suite.'
  ].join('\n');

  if (input.to) await sendMail({ to: input.to, subject, text });
  const adminTo = adminNotifyEmail();
  if (adminTo && input.state === 'submitted') {
    await sendMail({
      to: adminTo,
      subject: `Modération — ${input.title}`,
      text: `Une annonce attend une décision : ${input.title}.`
    });
  }
}

export async function notifySavedSearch(input: { to: string; title: string; slug: string }): Promise<void> {
  await sendMail({
    to: input.to,
    subject: `Nouvelle annonce — ${input.title}`,
    text: `Une annonce correspond à votre recherche : https://tivela.ma/fr/collection/${input.slug}`
  });
}

export async function notifySla(input: { to: string; leadName: string }): Promise<void> {
  await sendMail({
    to: input.to,
    subject: `Lead sans suite depuis 24 h — ${input.leadName}`,
    text: `Le lead ${input.leadName} n’a pas encore été traité. Ouvrez votre pipeline Tivela.`
  });
}
