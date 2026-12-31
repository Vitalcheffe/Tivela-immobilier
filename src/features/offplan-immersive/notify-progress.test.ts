import assert from 'node:assert/strict';
import { test } from 'node:test';
import { progressMailContent } from './notify-progress.ts';

test('progress mail is localized and links to the programme', () => {
  const fr = progressMailContent({
    name: 'Karim Alaoui',
    title: 'Résidence Al Manar',
    slug: 'residence-al-manar',
    progressPct: 62,
    note: 'Gros œuvre terminé, façades en cours.',
    locale: 'fr'
  });
  assert.match(fr.subject, /Résidence Al Manar — le chantier avance \(62 %\)/);
  assert.match(fr.text, /Bonjour Karim Alaoui/);
  assert.match(fr.text, /atteint 62 %/);
  assert.match(fr.text, /Gros œuvre terminé/);
  assert.equal(fr.url, 'https://tivela.ma/fr/programmes/residence-al-manar');
  assert.match(fr.text, /L’équipe Tivela/);

  const en = progressMailContent({
    name: null,
    title: 'Al Manar Residence',
    slug: 'al-manar',
    progressPct: 40,
    note: null,
    locale: 'en'
  });
  assert.match(en.subject, /construction at 40%/);
  assert.match(en.text, /Hello,/);
  assert.match(en.text, /has reached 40%/);
  assert.equal(en.url, 'https://tivela.ma/en/programmes/al-manar');
  // pas de note → pas de bloc note
  assert.ok(!en.text.includes('\n\n\n'));

  const ar = progressMailContent({
    name: 'سارة',
    title: 'منارة',
    slug: 'manar',
    progressPct: 75,
    note: null,
    locale: 'ar'
  });
  assert.match(ar.subject, /75%/);
  assert.match(ar.text, /مرحبًا سارة/);
  assert.match(ar.text, /فريق تيفيلا/);
  assert.equal(ar.url, 'https://tivela.ma/ar/programmes/manar');
});
