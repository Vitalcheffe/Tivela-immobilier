'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Upload, Film, ImageIcon, Check, Loader2 } from 'lucide-react';
import { HERO_CLIPS, type CustomHeroClip, type HeroSetting } from '@/lib/home/hero-clips';

/* ------------------------------------------------------------------ */
/* /admin/content — Film de l'accueil.                                  */
/* Un clic active un clip d'usine ou un clip envoyé. L'affiche d'un     */
/* clip envoyé est capturée dans le navigateur (image à 1 s).            */
/* ------------------------------------------------------------------ */

type Library = CustomHeroClip[];

async function patchSetting(key: 'home.hero' | 'home.hero.library', value: unknown) {
  const res = await fetch('/api/admin/site-settings', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ key, value })
  });
  const body = (await res.json().catch(() => ({}))) as { error?: string };
  if (!res.ok) throw new Error(body.error || 'request_failed');
}

/** Capture une image du film à 1 s pour servir d'affiche (JPEG). */
function capturePoster(file: File): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.src = url;
    const fail = (reason: string) => {
      URL.revokeObjectURL(url);
      reject(new Error(reason));
    };
    video.onerror = () => fail('video_unreadable');
    video.onloadedmetadata = () => {
      video.currentTime = Math.min(1, Math.max(0, (video.duration || 2) / 2));
    };
    video.onseeked = () => {
      try {
        const max = 1280;
        const scale = Math.min(1, max / Math.max(video.videoWidth, video.videoHeight));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(video.videoWidth * scale);
        canvas.height = Math.round(video.videoHeight * scale);
        const context = canvas.getContext('2d');
        if (!context) return fail('canvas_unavailable');
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(
          (blob) => {
            URL.revokeObjectURL(url);
            if (blob) resolve(blob);
            else fail('poster_failed');
          },
          'image/jpeg',
          0.82
        );
      } catch {
        fail('poster_failed');
      }
    };
  });
}

async function upload(kind: 'video-portrait' | 'video-landscape' | 'poster-portrait' | 'poster-landscape', name: string, data: Blob, filename: string) {
  const form = new FormData();
  form.set('kind', kind);
  form.set('name', name);
  form.set('file', new File([data], filename, { type: data.type }));
  const res = await fetch('/api/admin/site-media', { method: 'POST', body: form });
  const body = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
  if (!res.ok || !body.url) throw new Error(body.error || 'upload_failed');
  return body.url as string;
}

export function SiteContentConsole() {
  const [hero, setHero] = useState<HeroSetting | null>(null);
  const [library, setLibrary] = useState<Library>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [label, setLabel] = useState('');
  const [portrait, setPortrait] = useState<File | null>(null);
  const [landscape, setLandscape] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const portraitRef = useRef<HTMLInputElement>(null);
  const landscapeRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/site-settings');
      const body = (await res.json()) as { hero?: HeroSetting; library?: Library };
      setHero(body.hero ?? { clip: 'hassan2' });
      setLibrary(body.library ?? []);
      setError(null);
    } catch {
      setError('Impossible de charger les réglages.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function activate(clip: HeroSetting) {
    setBusy(typeof clip.clip === 'string' ? clip.clip : 'custom');
    setError(null);
    try {
      await patchSetting('home.hero', { clip: clip.clip, custom: clip.custom ?? null });
      setHero(clip.clip === 'custom' && clip.custom ? { clip: 'custom', custom: clip.custom } : { clip: clip.clip });
      setNotice('Film de l’accueil mis à jour. La page d’accueil affiche ce choix au prochain chargement.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Enregistrement impossible.');
    } finally {
      setBusy(null);
    }
  }

  async function send(event: React.FormEvent) {
    event.preventDefault();
    if (!portrait || !label.trim()) return;
    const id = label
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60);
    if (!/^[a-z0-9]/.test(id)) {
      setError('Donnez un titre simple (lettres et chiffres).');
      return;
    }
    setBusy('upload');
    setProgress(5);
    setError(null);
    try {
      const posterBlob = await capturePoster(portrait);
      setProgress(20);
      const posterUrl = await upload('poster-portrait', id, posterBlob, `${id}-portrait.jpg`);
      setProgress(35);
      const portraitUrl = await upload('video-portrait', id, portrait, `${id}-portrait.${portrait.name.split('.').pop() || 'mp4'}`);
      setProgress(65);
      let landscapeUrl: string | null = null;
      let landscapePoster: string | null = null;
      if (landscape) {
        const landPoster = await capturePoster(landscape);
        setProgress(75);
        landscapePoster = await upload('poster-landscape', id, landPoster, `${id}-landscape.jpg`);
        landscapeUrl = await upload('video-landscape', id, landscape, `${id}-landscape.${landscape.name.split('.').pop() || 'mp4'}`);
      }
      setProgress(90);
      const entry: CustomHeroClip = { id, label: label.trim().slice(0, 120), portraitUrl, landscapeUrl, portraitPoster: posterUrl, landscapePoster };
      const nextLibrary = [entry, ...library.filter((row) => row.id !== id)].slice(0, 20);
      await patchSetting('home.hero.library', nextLibrary);
      await patchSetting('home.hero', { clip: 'custom', custom: entry });
      setLibrary(nextLibrary);
      setHero({ clip: 'custom', custom: entry });
      setLabel('');
      setPortrait(null);
      setLandscape(null);
      if (portraitRef.current) portraitRef.current.value = '';
      if (landscapeRef.current) landscapeRef.current.value = '';
      setNotice('Vidéo envoyée et activée sur la page d’accueil.');
    } catch (e) {
      setError(e instanceof Error ? `Échec de l’envoi (${e.message}). Le film précédent reste actif.` : 'Échec de l’envoi.');
    } finally {
      setBusy(null);
      setProgress(0);
    }
  }

  const activeId = hero?.clip === 'custom' ? hero.custom?.id : hero?.clip;

  return (
    <div className="mx-auto max-w-[1100px] px-5 py-8 md:px-8">
      <div className="flex flex-col gap-1 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-tight">Film de la page d’accueil</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted">
            Plein écran, son coupé, lu en boucle sous le message et la recherche. Les clips d’usine sont des prises de vue réelles sous licence libre (Pexels) ; vos propres vidéos drone prendront leur place ici.
          </p>
        </div>
        <a href="/" target="_blank" rel="noreferrer" className="btn-secondary self-start md:self-auto">
          Voir l’accueil
        </a>
      </div>

      {error ? (
        <p role="alert" className="mt-6 rounded-2xl border border-[#E7C9C0] bg-[#FBF1EE] px-4 py-3 text-sm text-[#8A2E1D]">
          {error}
        </p>
      ) : null}
      {notice ? (
        <p role="status" className="mt-6 flex items-center gap-2 rounded-2xl border border-[#CFE3D6] bg-[#F0F7F2] px-4 py-3 text-sm text-[#1F5A3A]">
          <Check size={16} /> {notice}
        </p>
      ) : null}

      <section className="mt-8">
        <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-muted">Clips disponibles</h2>
        {loading ? (
          <p className="mt-4 text-sm text-muted">Chargement…</p>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {HERO_CLIPS.map((clip) => {
              const on = activeId === clip.id;
              return (
                <article key={clip.id} className={`overflow-hidden rounded-2xl border bg-white ${on ? 'border-ink' : 'border-line'}`}>
                  <div className="relative aspect-[16/10] bg-[#E9EEF2]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={clip.files.landscape.poster} alt="" className="h-full w-full object-cover" />
                  </div>
                  <div className="flex items-center justify-between gap-3 p-4">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{clip.label.fr}</p>
                      <p className="mt-0.5 text-xs text-muted">
                        {clip.credit.source} · licence libre
                      </p>
                    </div>
                    <button type="button" onClick={() => void activate({ clip: clip.id })} disabled={on || busy !== null} className={on ? 'btn-secondary' : 'btn-primary'}>
                      {on ? (
                        <>
                          <Check size={14} /> Actif
                        </>
                      ) : busy === clip.id ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        'Activer'
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
            {library.map((clip) => {
              const on = activeId === clip.id;
              return (
                <article key={clip.id} className={`overflow-hidden rounded-2xl border bg-white ${on ? 'border-ink' : 'border-line'}`}>
                  <div className="relative aspect-[16/10] bg-[#E9EEF2]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={clip.landscapePoster ?? clip.portraitPoster} alt="" className="h-full w-full object-cover" />
                  </div>
                  <div className="flex items-center justify-between gap-3 p-4">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{clip.label}</p>
                      <p className="mt-0.5 text-xs text-muted">Vidéo Tivela</p>
                    </div>
                    <button type="button" onClick={() => void activate({ clip: 'custom', custom: clip })} disabled={on || busy !== null} className={on ? 'btn-secondary' : 'btn-primary'}>
                      {on ? (
                        <>
                          <Check size={14} /> Actif
                        </>
                      ) : busy === 'custom' ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        'Activer'
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="mt-10 rounded-2xl border border-line bg-white p-5 md:p-6">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <Upload size={18} /> Envoyer une vidéo Tivela
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
          Format vertical 9:16 pour le téléphone (recommandé), H.264 MP4, 6 à 12 secondes, 25 Mo maximum. Un second fichier 16:9 optionnel remplace le recadrage sur grand écran. L’affiche est extraite automatiquement.
        </p>
        <form onSubmit={send} className="mt-5 grid gap-4 md:grid-cols-3">
          <label className="block md:col-span-3">
            <span className="text-sm font-medium">Titre</span>
            <input value={label} onChange={(e) => setLabel(e.target.value)} className="input mt-1" placeholder="Drone — Palm Jumeirah au lever du jour" maxLength={120} required />
          </label>
          <label className="block">
            <span className="flex items-center gap-2 text-sm font-medium">
              <Film size={16} /> Vidéo verticale (téléphone)
            </span>
            <input ref={portraitRef} type="file" accept="video/mp4,video/webm" className="input mt-1" onChange={(e) => setPortrait(e.target.files?.[0] ?? null)} required />
          </label>
          <label className="block">
            <span className="flex items-center gap-2 text-sm font-medium">
              <Film size={16} /> Vidéo paysage (écran, optionnel)
            </span>
            <input ref={landscapeRef} type="file" accept="video/mp4,video/webm" className="input mt-1" onChange={(e) => setLandscape(e.target.files?.[0] ?? null)} />
          </label>
          <div className="flex items-end">
            <button type="submit" disabled={!portrait || !label.trim() || busy !== null} className="btn-primary w-full disabled:opacity-60">
              {busy === 'upload' ? (
                <>
                  <Loader2 size={16} className="animate-spin" /> Envoi {progress} %
                </>
              ) : (
                <>
                  <ImageIcon size={16} /> Envoyer et activer
                </>
              )}
            </button>
          </div>
        </form>
        {portrait ? (
          <p className="mt-3 text-xs text-muted">
            Fichier : {portrait.name} · {(portrait.size / 1048576).toFixed(1)} Mo
            {landscape ? ` · paysage : ${landscape.name}` : ''}
          </p>
        ) : null}
      </section>

      <p className="mt-8 text-xs leading-5 text-muted">
        Credits : clips d’usine sous licence Pexels (utilisation libre, attribution non requise).
        {HERO_CLIPS.map((clip) => (
          <a key={clip.id} className="ml-2 underline underline-offset-2" href={clip.credit.url} target="_blank" rel="noreferrer">
            {clip.label.fr}
          </a>
        ))}
      </p>
    </div>
  );
}
