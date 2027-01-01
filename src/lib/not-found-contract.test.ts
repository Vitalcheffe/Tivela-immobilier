import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { join } from 'node:path';

const root = join(import.meta.dirname, '../..');

function read(rel: string): string {
  return readFileSync(join(root, rel), 'utf8');
}

test('root not-found stays static and never reads cookies', () => {
  const source = read('src/app/not-found.tsx');
  assert.equal(source.includes('cookies('), false);
  assert.equal(source.includes('next/headers'), false);
  assert.match(source, /RootNotFound/);
});

test('missing catalogue and hub resources call notFound in generateMetadata', () => {
  const files = [
    'src/app/(site)/[locale]/collection/[slug]/page.tsx',
    'src/app/[locale]/programmes/[slug]/page.tsx',
    'src/app/[locale]/programmes/[slug]/lots/[lot]/page.tsx',
    'src/app/[locale]/promoteurs/[slug]/page.tsx',
    'src/app/[locale]/agences/[slug]/page.tsx',
    'src/app/[locale]/p/[slug]/page.tsx',
    'src/app/(site)/[locale]/marche/[city]/page.tsx',
    'src/app/(site)/[locale]/marche/[city]/[zone]/page.tsx',
    'src/app/(site)/[locale]/acheter/[city]/page.tsx',
    'src/app/[locale]/guides/[slug]/page.tsx'
  ];
  for (const file of files) {
    const source = read(file);
    const metadata = source.slice(source.indexOf('generateMetadata'), source.indexOf('export default'));
    assert.match(metadata, /notFound\(/, `${file} generateMetadata must call notFound()`);
  }
});

test('list-page loading UI does not wrap dynamic slug routes', () => {
  const wrapped = [
    'src/app/(site)/[locale]/collection/loading.tsx',
    'src/app/(site)/[locale]/marche/loading.tsx',
    'src/app/[locale]/programmes/loading.tsx',
    'src/app/[locale]/agences/loading.tsx'
  ];
  for (const file of wrapped) {
    assert.throws(() => read(file), /ENOENT/);
  }
  read('src/app/(site)/[locale]/collection/(index)/loading.tsx');
  read('src/app/(site)/[locale]/marche/(index)/loading.tsx');
  read('src/app/[locale]/programmes/(index)/loading.tsx');
  read('src/app/[locale]/agences/(index)/loading.tsx');
});
