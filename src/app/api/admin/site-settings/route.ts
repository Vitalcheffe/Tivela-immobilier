import { NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import { z } from 'zod';
import { getSiteSetting, SITE_SETTINGS_TAG, writeSiteSetting } from '@/lib/site-settings';
import { requireAdminActor } from '@/lib/admin-auth';
import { writeAdminAudit } from '@/lib/admin-audit';
import { parseHeroSetting } from '@/lib/home/hero-clips';

export const runtime = 'nodejs';

/* ------------------------------------------------------------------ */
/* Réglages publics du site (/admin/content).                          */
/* GET renvoie le réglage courant du film d'accueil et sa bibliothèque  */
/* personnalisée ; PATCH écrit une valeur validée, journalise et        */
/* invalide le cache public.                                             */
/* ------------------------------------------------------------------ */

const ClipIdSchema = z.string().regex(/^[a-z0-9][a-z0-9-]{0,60}$/);
const LibrarySchema = z.array(
  z.object({
    id: ClipIdSchema,
    label: z.string().trim().min(1).max(120),
    portraitUrl: z.string().max(600),
    landscapeUrl: z.string().max(600).nullable(),
    portraitPoster: z.string().max(600),
    landscapePoster: z.string().max(600).nullable()
  })
);

const PatchSchema = z.discriminatedUnion('key', [
  z.object({
    key: z.literal('home.hero'),
    value: z.object({ clip: ClipIdSchema, custom: z.unknown().optional() })
  }),
  z.object({ key: z.literal('home.hero.library'), value: LibrarySchema.max(20) })
]);

export async function GET() {
  if (!(await requireAdminActor('content.manage'))) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  const [hero, library] = await Promise.all([getSiteSetting('home.hero'), getSiteSetting('home.hero.library')]);
  return NextResponse.json({ hero: parseHeroSetting(hero) ?? { clip: 'hassan2' }, library: Array.isArray(library) ? library : [] });
}

export async function PATCH(req: Request) {
  const actor = await requireAdminActor('content.manage');
  if (!actor) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }
  const parsed = PatchSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'invalid_body' }, { status: 400 });
  const { key, value } = parsed.data;

  let next: unknown = value;
  if (key === 'home.hero') {
    const hero = parseHeroSetting({ clip: value.clip, custom: value.custom ?? null });
    if (!hero) return NextResponse.json({ error: 'invalid_hero' }, { status: 400 });
    if (hero.clip === 'custom') {
      // Un clip personnalisé n'est activable que s'il figure dans la bibliothèque envoyée.
      const library = await getSiteSetting('home.hero.library');
      const entry = Array.isArray(library) ? (library as unknown[]).find((row) => (row as { id?: string })?.id === hero.custom?.id) : null;
      if (!entry) return NextResponse.json({ error: 'unknown_clip' }, { status: 400 });
      next = { clip: 'custom', custom: entry };
    } else {
      next = { clip: hero.clip };
    }
  }

  const written = await writeSiteSetting(key, next);
  if (!written.ok) return NextResponse.json({ error: written.error ?? 'write_failed' }, { status: 502 });
  revalidateTag(SITE_SETTINGS_TAG);
  await writeAdminAudit(actor, 'site_settings.update', 'site_settings', key, { previous: written.previous, next });
  return NextResponse.json({ ok: true });
}

