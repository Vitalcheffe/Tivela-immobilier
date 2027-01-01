'use client';

import { useCallback, useEffect, useState } from 'react';
import { immersiveDeskFetch } from './client';
import { PlanEditor } from './PlanEditor';
import { RoomAnnotator } from '@/features/catalogue/RoomAnnotator';
import { HotspotEditor } from '@/features/catalogue/HotspotEditor';
import type { ImmersiveDeskPayload, ImmersiveLocale } from './types';

export function DeveloperImmersiveDesk({ locale, projectId }: { locale: ImmersiveLocale; projectId: string }) {
  const [data, setData] = useState<ImmersiveDeskPayload | null>(null);
  const [message, setMessage] = useState('');

  const reload = useCallback(async () => {
    const res = await immersiveDeskFetch(`/api/workspace/offplan-immersive/${projectId}`);
    if (!res?.ok) return;
    setData((await res.json()) as ImmersiveDeskPayload);
  }, [projectId]);

  useEffect(() => {
    void reload();
  }, [reload]);

  async function upload(kind: string, file: File, extra?: Record<string, string>) {
    const form = new FormData();
    form.set('file', file);
    form.set('kind', kind);
    if (extra) Object.entries(extra).forEach(([key, value]) => form.set(key, value));
    const res = await immersiveDeskFetch(`/api/workspace/offplan-immersive/${projectId}/upload`, { method: 'POST', body: form });
    setMessage(res?.ok ? (locale === 'en' ? 'Saved.' : locale === 'ar' ? 'تم الحفظ.' : 'Enregistré.') : locale === 'en' ? 'Upload failed.' : 'Échec de l’envoi.');
    await reload();
    return res;
  }

  async function patch(body: Record<string, unknown>) {
    const res = await immersiveDeskFetch(`/api/workspace/offplan-immersive/${projectId}`, {
      method: 'PATCH',
      body: JSON.stringify(body)
    });
    setMessage(res?.ok ? (locale === 'en' ? 'Saved.' : 'Enregistré.') : 'Erreur');
    await reload();
  }

  if (!projectId) return null;

  return (
    <section className="mt-8 rounded-[28px] border border-[#E7E3DC] bg-white p-5">
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">
        {locale === 'en' ? 'Immersive programme' : locale === 'ar' ? 'تجربة المشروع' : 'Expérience programme'}
      </p>
      <h2 className="mt-2 font-display text-3xl tracking-tight">
        {locale === 'en' ? 'Plans, visits, site, reservations' : locale === 'ar' ? 'مخططات وزيارات وورشة وحجوزات' : 'Plans, visites, chantier, réservations'}
      </h2>
      <p className="mt-2 text-sm text-[#5C5852]">
        {locale === 'en'
          ? 'Upload real plans and media. Empty states stay empty until you publish files.'
          : 'Uploadez les plans et médias réels. Les états vides restent vides tant qu’aucun fichier n’est publié.'}
      </p>

      <div className="mt-6 grid gap-6">
        <div>
          <h3 className="font-semibold">{locale === 'en' ? 'Master plan / floor plan' : 'Plan de masse / plan d’étage'}</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            <label className="rounded-full border border-[#E7E3DC] px-4 py-2 text-sm font-semibold">
              {locale === 'en' ? 'Upload master plan' : 'Uploader le plan de masse'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) void upload('plan', file, { planKind: 'masterplan', label: 'Plan de masse' });
                }}
              />
            </label>
            <label className="rounded-full border border-[#E7E3DC] px-4 py-2 text-sm font-semibold">
              PDF plan
              <input
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) void upload('plan_pdf', file);
                }}
              />
            </label>
            <label className="rounded-full border border-[#E7E3DC] px-4 py-2 text-sm font-semibold">
              {locale === 'en' ? 'Upload floor plan' : 'Uploader un plan d’étage'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) void upload('plan', file, { planKind: 'floor', label: 'Plan d’étage' });
                }}
              />
            </label>
            <button type="button" onClick={() => void patch({ action: 'sync_units' })} className="rounded-full border border-[#E7E3DC] px-4 py-2 text-sm font-semibold">
              {locale === 'en' ? 'Sync lots from inventory' : 'Synchroniser les lots'}
            </button>
          </div>
          {data ? (
            <div className="mt-4">
              <PlanEditor locale={locale} projectId={projectId} sheets={data.sheets} zones={data.zones} lots={data.lots} onSaved={() => void reload()} />
              <HotspotEditor locale={locale} projectId={projectId} sheets={data.sheets} onSaved={() => void reload()} />
              <RoomAnnotator locale={locale} projectId={projectId} sheets={data.sheets} onSaved={() => void reload()} />
            </div>
          ) : null}
        </div>

        <div>
          <h3 className="font-semibold">{locale === 'en' ? 'Lots' : 'Lots'}</h3>
          <form
            className="mt-3 grid gap-2 md:grid-cols-6"
            onSubmit={(event) => {
              event.preventDefault();
              const fd = new FormData(event.currentTarget);
              void patch({
                action: 'lot',
                code: String(fd.get('code') ?? ''),
                surface: Number(fd.get('surface') ?? 0) || null,
                price: Number(fd.get('price') ?? 0) || null,
                orientation: String(fd.get('orientation') ?? '') || null,
                floor_label: String(fd.get('floor') ?? '') || null,
                stack: String(fd.get('stack') ?? '') || null,
                view_label: String(fd.get('view') ?? '') || null,
                bedrooms: Number(fd.get('bedrooms') ?? 0) || null,
                typology: String(fd.get('typology') ?? '') || null,
                status: 'disponible'
              });
              event.currentTarget.reset();
            }}
          >
            <input name="code" required placeholder="A-12" className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
            <input name="surface" placeholder="m²" className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
            <input name="price" placeholder={locale === 'en' ? 'Price' : 'Prix'} className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
            <input name="orientation" placeholder={locale === 'en' ? 'Orientation' : 'Orientation'} className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
            <input name="floor" placeholder={locale === 'en' ? 'Floor' : 'Étage'} className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
            <input name="stack" placeholder="Stack" className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
            <input name="view" placeholder={locale === 'en' ? 'View' : 'Vue'} className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
            <input name="bedrooms" placeholder={locale === 'en' ? 'Beds' : 'Chambres'} className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
            <input name="typology" placeholder="T2" className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
            <button type="submit" className="rounded-full bg-[#111111] px-4 py-2 text-sm font-semibold text-white">
              {locale === 'en' ? 'Add lot' : 'Ajouter'}
            </button>
          </form>
          <ul className="mt-3 grid gap-2 text-sm">
            {(data?.lots ?? []).map((lot) => (
              <li key={lot.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E7E3DC] px-3 py-2">
                <span>
                  {lot.code} · {lot.status} · {lot.surface ?? '—'} m²
                </span>
                <select
                  value={lot.status}
                  onChange={(event) =>
                    void patch({
                      action: 'lot',
                      lotId: lot.id,
                      code: lot.code,
                      status: event.target.value,
                      surface: lot.surface,
                      price: lot.price,
                      orientation: lot.orientation,
                      floor_label: lot.floor_label
                    })
                  }
                  className="rounded-full border border-[#E7E3DC] px-2 py-1"
                >
                  <option value="disponible">disponible</option>
                  <option value="optionne">optionne</option>
                  <option value="reserve">reserve</option>
                  <option value="vendu">vendu</option>
                </select>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="font-semibold">{locale === 'en' ? '3D, 360, drone' : '3D, 360, drone'}</h3>
          <form
            className="mt-3 grid gap-2 md:grid-cols-[1fr_auto]"
            onSubmit={(event) => {
              event.preventDefault();
              const fd = new FormData(event.currentTarget);
              void patch({ action: 'media', kind: 'tour_iframe', url: String(fd.get('tour') ?? ''), title_fr: 'Visite 3D' });
              event.currentTarget.reset();
            }}
          >
            <input name="tour" required placeholder="https://my.matterport.com/… · YouTube · Vimeo" className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
            <button type="submit" className="rounded-full bg-[#111111] px-4 py-2 text-sm font-semibold text-white">
              {locale === 'en' ? 'Add tour URL' : 'Ajouter la visite'}
            </button>
          </form>
          <div className="mt-3 flex flex-wrap gap-2">
            <label className="rounded-full border border-[#E7E3DC] px-4 py-2 text-sm font-semibold">
              Photo 360
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) void upload('photo360', file);
                }}
              />
            </label>
            <label className="rounded-full border border-[#E7E3DC] px-4 py-2 text-sm font-semibold">
              {locale === 'en' ? 'Drone MP4' : 'Vidéo drone MP4'}
              <input
                type="file"
                accept="video/mp4,video/webm"
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) void upload('video', file);
                }}
              />
            </label>
            <label className="rounded-full border border-[#E7E3DC] px-4 py-2 text-sm font-semibold">
              Logo
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) void upload('logo', file);
                }}
              />
            </label>
            <label className="rounded-full border border-[#E7E3DC] px-4 py-2 text-sm font-semibold">
              {locale === 'en' ? 'Gallery photo' : 'Photo galerie'}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) void upload('gallery', file);
                }}
              />
            </label>
          </div>
        </div>

        <div>
          <h3 className="font-semibold">{locale === 'en' ? 'Construction update' : 'Point de chantier'}</h3>
          <form
            className="mt-3 grid gap-2 md:grid-cols-4"
            onSubmit={(event) => {
              event.preventDefault();
              const fd = new FormData(event.currentTarget);
              void patch({
                action: 'progress',
                dated_on: String(fd.get('date') ?? ''),
                progress_pct: Number(fd.get('pct') ?? 0),
                note_fr: String(fd.get('note') ?? ''),
                note_en: String(fd.get('note_en') ?? '') || null,
                note_ar: String(fd.get('note_ar') ?? '') || null,
                photos: String(fd.get('photos') ?? '')
                  .split(',')
                  .map((item) => item.trim())
                  .filter(Boolean)
              });
            }}
          >
            <input name="date" type="date" required className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
            <input name="pct" type="number" min={0} max={100} required placeholder="%" className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
            <input name="note" placeholder={locale === 'en' ? 'Note' : 'Note'} className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
            <input name="note_en" placeholder="Note EN" className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
            <input name="note_ar" placeholder="ملاحظة" className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
            <input name="photos" placeholder="https://…, https://…" className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
            <button type="submit" className="rounded-full bg-[#111111] px-4 py-2 text-sm font-semibold text-white">
              {locale === 'en' ? 'Publish update' : 'Publier'}
            </button>
          </form>
        </div>

        <div>
          <h3 className="font-semibold">{locale === 'en' ? 'Documents and deposit' : 'Documents et acompte'}</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            <label className="rounded-full border border-[#E7E3DC] px-4 py-2 text-sm font-semibold">
              PDF
              <input
                type="file"
                accept="application/pdf"
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (!file) return;
                  void upload('document', file).then(async (res) => {
                    if (!res?.ok) return;
                    const json = (await res.json()) as { path?: string; url?: string };
                    await patch({
                      action: 'document',
                      kind: 'plans',
                      title_fr: file.name,
                      storage_path: json.path ?? null,
                      public_url: json.url ?? null
                    });
                  });
                }}
              />
            </label>
          </div>
          <form
            className="mt-3 grid gap-2 md:grid-cols-3"
            onSubmit={(event) => {
              event.preventDefault();
              const fd = new FormData(event.currentTarget);
              void patch({
                action: 'brand',
                reservation_deposit: Number(fd.get('deposit') ?? 0) || null,
                reservation_currency: String(fd.get('currency') ?? 'MAD'),
                brand_accent: String(fd.get('accent') ?? '#111111'),
                minisite_enabled: true,
                minisite_headline_fr: String(fd.get('headline') ?? '')
              });
            }}
          >
            <input name="deposit" placeholder={locale === 'en' ? 'Deposit amount' : 'Montant d’acompte'} className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
            <input name="accent" placeholder="#111111" className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
            <input name="headline" placeholder={locale === 'en' ? 'Mini-site headline' : 'Titre mini-site'} className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
            <select name="currency" className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm">
              <option>MAD</option>
              <option>AED</option>
              <option>EUR</option>
            </select>
            <button type="submit" className="rounded-full bg-[#111111] px-4 py-2 text-sm font-semibold text-white">
              {locale === 'en' ? 'Save mini-site' : 'Enregistrer le mini-site'}
            </button>
          </form>
        </div>

        <div>
          <h3 className="font-semibold">{locale === 'en' ? 'Reservation requests' : 'Demandes de réservation'}</h3>
          {(data?.reservations ?? []).length === 0 ? (
            <p className="mt-2 text-sm text-[#5C5852]">{locale === 'en' ? 'No request yet.' : 'Aucune demande pour l’instant.'}</p>
          ) : (
            <ul className="mt-3 grid gap-2">
              {data?.reservations.map((row) => (
                <li key={row.id} className="rounded-2xl border border-[#E7E3DC] p-3 text-sm">
                  <p className="font-semibold">
                    {row.lot_code} · {row.buyer_name} · {row.status}
                  </p>
                  <p className="text-[#5C5852]">
                    {row.buyer_email} · {row.buyer_phone}
                  </p>
                  {row.status === 'requested' ? (
                    <div className="mt-2 flex gap-2">
                      <button type="button" onClick={() => void patch({ action: 'reservation', reservationId: row.id, decision: 'option_48h' })} className="rounded-full bg-[#111111] px-3 py-1.5 text-white">
                        Option 48 h
                      </button>
                      <button type="button" onClick={() => void patch({ action: 'reservation', reservationId: row.id, decision: 'rejected' })} className="rounded-full border border-[#E7E3DC] px-3 py-1.5">
                        {locale === 'en' ? 'Reject' : 'Refuser'}
                      </button>
                    </div>
                  ) : null}
                  {row.status === 'option_48h' ? (
                    <button type="button" onClick={() => void patch({ action: 'reservation', reservationId: row.id, decision: 'confirmed' })} className="mt-2 rounded-full bg-[#111111] px-3 py-1.5 text-white">
                      {locale === 'en' ? 'Confirm reservation' : 'Confirmer la réservation'}
                    </button>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      {message ? <p className="mt-4 text-sm text-[#5C5852]">{message}</p> : null}
    </section>
  );
}
