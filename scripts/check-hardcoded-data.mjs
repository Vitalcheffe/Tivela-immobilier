#!/usr/bin/env node
/**
 * Flags hardcoded business data in runtime source.
 * Seed catalogs under src/data and src/lib/data/seed may exist for operator scripts only.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const runtimeRoots = ['src/app', 'src/components', 'src/lib'];
const banned = [
  /from ['"]@\/data\/(agencies|developments|preview-demos|zones|morocco-zones|dubai-zones|uae-zones)['"]/,
  /from ['"]@\/lib\/data\/seed\//,
  /from ['"]@\/lib\/workspace-demo['"]/,
  /OFF_MARKET_DOSSIERS\s*=\s*\[\s*\{/,
  /DEMO_(DEALS|LISTING|PITCHES|TEAM|PROJECTS|PIPELINE_LEADS|PENDING_AGENCIES)\s*[:=]\s*\[\s*\{/,
  /previewDemoProperties|previewDemos/
];

const allow = [
  /src\/data\//,
  /src\/lib\/data\/seed\//,
  /scripts\//
];

function walk(dir, files = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, files);
    else if (/\.(ts|tsx|js|mjs)$/.test(name)) files.push(path);
  }
  return files;
}

const catalogFiles = [
  'src/data/agencies.ts',
  'src/data/developments.ts',
  'src/data/preview-demos.ts',
  'src/components/offmarket/dossiers.ts'
];

const hits = [];
for (const rel of catalogFiles) {
  const text = readFileSync(join(root, rel), 'utf8');
  if (/export const (agencies|developments|previewDemos|previewDemoProperties|OFF_MARKET_DOSSIERS|SELLER_ZONES)[^=]*=\s*\[\s*\{/.test(text)) {
    hits.push(`${rel} :: catalog still contains records`);
  }
}
for (const base of runtimeRoots) {
  for (const file of walk(join(root, base))) {
    const rel = relative(root, file);
    if (allow.some((rule) => rule.test(rel))) continue;
    const text = readFileSync(file, 'utf8');
    for (const rule of banned) {
      if (rule.test(text)) hits.push(`${rel} :: ${rule}`);
    }
  }
}

if (hits.length) {
  console.error('Hardcoded business data found:');
  for (const hit of hits) console.error(' -', hit);
  process.exit(1);
}

console.log('No hardcoded business-data imports in runtime source.');
