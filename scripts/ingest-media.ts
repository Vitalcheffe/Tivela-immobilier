/**
 * Ingestion média curatée — Unsplash API / Pexels API.
 *
 * Télécharge dans public/media/library/ des photos d'architecture contemporaine
 * ultra-luxe (requêtes curatées), avec validation HTTP 200 + type image,
 * puis compression via scripts/optimize-bank.py (Pillow).
 *
 * Usage :
 *   UNSPLASH_ACCESS_KEY=... npm run media:ingest
 *   PEXELS_API_KEY=...      npm run media:ingest
 *
 * Sans clé : le script liste la banque locale auto-hébergée (déjà commitée)
 * et vérifie que chaque fichier référencé par le seed est présent.
 */

import { createWriteStream } from 'node:fs';
import { existsSync, mkdirSync, statSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LIB = path.join(__dirname, '..', 'public', 'media', 'library');

// Requêtes curatées — architecture contemporaine ultra-luxe uniquement.
const QUERIES: Record<string, string> = {
  villa: 'minimalist luxury concrete villa infinity pool twilight',
  penthouse: 'luxury penthouse skyline floor to ceiling glass',
  morocco: 'modern moroccan architectural villa warm limestone courtyard',
  interior: 'contemporary architectural interior travertine marble minimal',
  dubai: 'dubai downtown skyline dusk aerial',
  marina: 'luxury yacht marina waterfront modern towers',
  golf: 'golf course luxury residential community aerial palm trees',
  riad: 'moroccan riad courtyard architecture contemporary',
  facade: 'minimal modern house facade warm stone wood evening',
  pool: 'luxury swimming pool terrace ocean sunset'
};

const PER_THEME = 6;

interface Hit {
  url: string;
  credit: string;
}

async function fetchUnsplash(query: string, count: number): Promise<Hit[]> {
  const key = process.env.UNSPLASH_ACCESS_KEY;
  if (!key) return [];
  const url = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&per_page=${count}&orientation=landscape&content_filter=high`;
  const res = await fetch(url, { headers: { Authorization: `Client-ID ${key}` } });
  if (!res.ok) throw new Error(`Unsplash ${res.status}`);
  const data = await res.json();
  return (data.results ?? []).map((r: { urls: { raw: string }; user: { name: string }; id: string }) => ({
    url: `${r.urls.raw}&w=1920&q=82&fm=jpg&fit=max`,
    credit: `Photo ${r.user.name} / Unsplash (${r.id})`
  }));
}

async function fetchPexels(query: string, count: number): Promise<Hit[]> {
  const key = process.env.PEXELS_API_KEY;
  if (!key) return [];
  const url = `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=${count}&orientation=landscape`;
  const res = await fetch(url, { headers: { Authorization: key } });
  if (!res.ok) throw new Error(`Pexels ${res.status}`);
  const data = await res.json();
  return (data.photos ?? []).map((p: { src: { landscape: string }; photographer: string; id: number }) => ({
    url: p.src.landscape,
    credit: `Photo ${p.photographer} / Pexels (${p.id})`
  }));
}

async function download(hit: Hit, dest: string): Promise<boolean> {
  if (existsSync(dest) && statSync(dest).size > 10_000) return true; // cache
  const res = await fetch(hit.url, { headers: { 'User-Agent': 'TivelaMediaIngest/1.0' } });
  if (!res.ok || !res.ok) return false;
  const ctype = res.headers.get('content-type') ?? '';
  if (!ctype.startsWith('image/')) return false;
  await pipeline(Readable.fromWeb(res.body as never), createWriteStream(dest));
  return statSync(dest).size > 10_000;
}

async function main() {
  mkdirSync(LIB, { recursive: true });
  const credits: Record<string, string> = {};
  const creditsFile = path.join(LIB, 'CREDITS.json');
  if (existsSync(creditsFile)) Object.assign(credits, JSON.parse(await readFile(creditsFile, 'utf8')));

  const hasApi = Boolean(process.env.UNSPLASH_ACCESS_KEY || process.env.PEXELS_API_KEY);
  if (!hasApi) {
    console.log('Aucune clé API détectée (UNSPLASH_ACCESS_KEY / PEXELS_API_KEY).');
    console.log('Mode vérification : la banque locale auto-hébergée doit être complète.\n');
  }

  let ok = 0, fail = 0;
  for (const [theme, query] of Object.entries(QUERIES)) {
    let hits: Hit[] = [];
    if (hasApi) {
      try { hits = await fetchUnsplash(query, PER_THEME); } catch (e) { console.warn(`Unsplash: ${e}`); }
      if (hits.length < PER_THEME) {
        try { hits = hits.concat(await fetchPexels(query, PER_THEME - hits.length)); } catch (e) { console.warn(`Pexels: ${e}`); }
      }
    }
    for (let i = 0; i < PER_THEME; i++) {
      const name = `${theme}-${String(i + 1).padStart(2, '0')}.jpg`;
      const dest = path.join(LIB, name);
      if (hits[i]) {
        const done = await download(hits[i], dest);
        done ? ok++ : fail++;
        if (done) credits[name] = hits[i].credit;
      } else if (existsSync(dest)) {
        ok++;
      } else {
        console.warn(`MANQUANT  ${name} — aucune source disponible`);
        fail++;
      }
    }
  }

  await writeFile(creditsFile, JSON.stringify(credits, null, 2));
  console.log(`\nBibliothèque : ${ok} fichiers disponibles, ${fail} manquants.`);
  console.log('Crédits photo :', path.relative(process.cwd(), creditsFile));
  if (fail > 0) process.exit(1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
