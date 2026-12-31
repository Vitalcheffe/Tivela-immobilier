'use client';

import dynamic from 'next/dynamic';
import { useEffect, useMemo, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { CinematicVideo } from '@/components/media/CinematicVideo';
import { immersiveCopy, localizedTitle } from './copy';
import { InteractivePlan } from './InteractivePlan';
import { LotSheet } from './LotSheet';
import type { ImmersiveLocale, ImmersivePublicPayload, ProgrammeLot } from './types';

const SphereViewer = dynamic(() => import('./SphereViewer').then((mod) => mod.SphereViewer), { ssr: false });

export function ImmersiveProgramme({
  locale,
  slug,
  minisite = false
}: {
  locale: ImmersiveLocale;
  slug: string;
  minisite?: boolean;
}) {
  const t = immersiveCopy(locale);
  const [data, setData] = useState<ImmersivePublicPayload | null>(null);
  const [lot, setLot] = useState<ProgrammeLot | null>(null);
  const [reserveLot, setReserveLot] = useState<ProgrammeLot | null>(null);
  const [sphere, setSphere] = useState<string | null>(null);
  const [video, setVideo] = useState<string | null>(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const res = await fetch(`/api/offplan-immersive/${slug}`, { cache: 'no-store' });
      if (!res.ok) return;
      const json = (await res.json()) as ImmersivePublicPayload;
      if (!cancelled) setData(json);
    }
    void load();
    const timer = window.setInterval(() => void load(), 12000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [slug]);

  const tours = useMemo(() => data?.media.filter((item) => item.kind === 'tour_iframe' || item.kind === 'photo360') ?? [], [data]);
  const videos = useMemo(() => data?.media.filter((item) => item.kind === 'drone_mp4' || item.kind === 'drone_hls') ?? [], [data]);
  const gallery = useMemo(() => data?.media.filter((item) => item.kind === 'gallery') ?? [], [data]);

  if (!data) return null;

  const title = localizedTitle(locale, data.project);

  async function submitLead(path: string, form: HTMLFormElement, extra?: Record<string, string>) {
    const fd = new FormData(form);
    const res = await fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: String(fd.get('name') ?? ''),
        email: String(fd.get('email') ?? ''),
        phone: String(fd.get('phone') ?? ''),
        locale,
        ...extra
      })
    });
    return res;
  }

  return (
    <div className={minisite ? '' : 'mx-auto max-w-[1180px] px-4 pb-16 md:px-8'}>
      {!minisite ? (
        <p className="mt-10">
          <Link href={`/p/${slug}`} className="text-sm font-semibold underline-offset-4 hover:underline">
            {t.minisite}
          </Link>
        </p>
      ) : null}

      <section className="mt-12">
        <h2 className="font-display text-3xl font-semibold tracking-tight">{t.plans}</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#5C5852]">{t.plansLead}</p>
        <div className="mt-5">
          <InteractivePlan locale={locale} sheets={data.sheets} zones={data.zones} lots={data.lots} onLot={setLot} />
        </div>
      </section>

      <section className="mt-12">
        <h2 className="font-display text-3xl font-semibold tracking-tight">{t.tours}</h2>
        {tours.length === 0 ? (
          <p className="mt-4 text-sm text-[#5C5852]">{t.noTours}</p>
        ) : (
          <div className="mt-5 grid gap-4">
            {tours.map((item) =>
              item.kind === 'tour_iframe' ? (
                <iframe
                  key={item.id}
                  src={item.url}
                  title={localizedTitle(locale, { title_fr: item.title_fr, title_en: item.title_en, title_ar: item.title_ar, title: t.tours })}
                  className="h-[min(70vh,520px)] w-full rounded-[24px] border border-[#E7E3DC] bg-white"
                  allow="xr-spatial-tracking; fullscreen"
                  loading="lazy"
                />
              ) : (
                <div key={item.id} className="rounded-[24px] border border-[#E7E3DC] bg-white p-4">
                  {sphere === item.url ? (
                    <SphereViewer src={item.url} label={item.title_fr || t.tours} />
                  ) : (
                    <button type="button" onClick={() => setSphere(item.url)} className="rounded-full bg-[#111111] px-4 py-2 text-sm font-semibold text-white">
                      {t.load360}
                    </button>
                  )}
                </div>
              )
            )}
          </div>
        )}
      </section>

      <section className="mt-12">
        <h2 className="font-display text-3xl font-semibold tracking-tight">{t.drone}</h2>
        {videos.length === 0 && gallery.length === 0 && !data.project.hero_video_url ? (
          <p className="mt-4 text-sm text-[#5C5852]">{t.noMedia}</p>
        ) : (
          <div className="mt-5 grid gap-4">
            {(data.project.hero_video_url ? [{ id: 'hero', url: data.project.hero_video_url, poster_url: data.project.hero_video_poster || data.project.cover_src }] : [])
              .concat(videos)
              .map((item) => (
                <div key={item.id} className="relative min-h-[240px] overflow-hidden rounded-[24px] bg-[#111111]">
                  {video === item.url ? (
                    <CinematicVideo src={item.url} poster={item.poster_url || data.project.cover_src || '/media/editorial/villa-lumen.jpg'} />
                  ) : (
                    <button type="button" onClick={() => setVideo(item.url)} className="absolute inset-0 grid place-items-center text-sm font-semibold text-white">
                      {t.play}
                    </button>
                  )}
                </div>
              ))}
            {gallery.length > 0 ? (
              <div className="grid gap-3 md:grid-cols-3">
                {gallery.map((item) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={item.id} src={item.url} alt={item.title_fr} className="h-48 w-full rounded-[20px] object-cover" />
                ))}
              </div>
            ) : null}
          </div>
        )}
      </section>

      <section className="mt-12">
        <h2 className="font-display text-3xl font-semibold tracking-tight">{t.construction}</h2>
        {data.progress.length === 0 ? (
          <p className="mt-4 text-sm text-[#5C5852]">{t.noProgress}</p>
        ) : (
          <ol className="mt-5 space-y-3">
            {data.progress.map((step) => (
              <li key={step.id} className="rounded-[20px] border border-[#E7E3DC] bg-white p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-semibold tabular-nums">{step.progress_pct}%</p>
                  <p className="text-sm text-[#5C5852]">{step.dated_on}</p>
                </div>
                <p className="mt-2 text-sm text-[#5C5852]">
                  {locale === 'ar' ? step.note_ar : locale === 'en' ? step.note_en : step.note_fr}
                </p>
                {step.photos.length > 0 ? (
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {step.photos.map((src) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img key={src} src={src} alt="" className="h-20 w-full rounded-xl object-cover" />
                    ))}
                  </div>
                ) : null}
              </li>
            ))}
          </ol>
        )}
        <form
          className="mt-5 grid gap-3 rounded-[24px] border border-[#E7E3DC] bg-white p-4 md:grid-cols-4"
          onSubmit={(event) => {
            event.preventDefault();
            void submitLead(`/api/offplan-immersive/${slug}/watch`, event.currentTarget).then((res) => {
              setMessage(res.ok ? t.watchOk : t.error);
            });
          }}
        >
          <input name="name" placeholder={t.name} className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
          <input name="email" required type="email" placeholder={t.email} className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
          <input name="phone" placeholder={t.phone} className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
          <button type="submit" className="rounded-full bg-[#111111] px-4 py-2 text-sm font-semibold text-white">
            {t.watch}
          </button>
        </form>
      </section>

      <section className="mt-12">
        <h2 className="font-display text-3xl font-semibold tracking-tight">{t.docs}</h2>
        <p className="mt-2 text-sm text-[#5C5852]">{t.docsLead}</p>
        <form
          className="mt-4 grid gap-3 rounded-[24px] border border-[#E7E3DC] bg-white p-4 md:grid-cols-4"
          onSubmit={(event) => {
            event.preventDefault();
            void submitLead(`/api/offplan-immersive/${slug}/documents`, event.currentTarget).then(async (res) => {
              if (!res.ok) {
                setMessage(t.error);
                return;
              }
              const json = (await res.json()) as { files?: Array<{ url: string; title_fr: string }> };
              json.files?.forEach((file) => window.open(file.url, '_blank', 'noopener,noreferrer'));
              setMessage(t.download);
            });
          }}
        >
          <input name="name" required placeholder={t.name} className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
          <input name="email" required type="email" placeholder={t.email} className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
          <input name="phone" required placeholder={t.phone} className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
          <button type="submit" className="rounded-full bg-[#111111] px-4 py-2 text-sm font-semibold text-white">
            {t.unlock}
          </button>
        </form>
      </section>

      {message ? <p className="mt-4 text-sm text-[#5C5852]">{message}</p> : null}

      {lot ? (
        <LotSheet
          locale={locale}
          lot={lot}
          onClose={() => setLot(null)}
          onReserve={() => {
            setReserveLot(lot);
            setLot(null);
          }}
        />
      ) : null}

      {reserveLot ? (
        <div className="fixed inset-0 z-[70] grid place-items-end bg-[#111111]/40 p-3 md:place-items-center">
          <form
            className="w-full max-w-lg rounded-[28px] border border-[#E7E3DC] bg-[#FAF9F6] p-5"
            onSubmit={(event) => {
              event.preventDefault();
              void submitLead(`/api/offplan-immersive/${slug}/reserve`, event.currentTarget, { lotId: reserveLot.id }).then(async (res) => {
                if (res.status === 409) {
                  setMessage(t.unavailable);
                  return;
                }
                if (!res.ok) {
                  setMessage(t.error);
                  return;
                }
                const json = (await res.json()) as { paymentUrl?: string | null; paymentsEnabled?: boolean };
                if (json.paymentUrl) window.location.href = json.paymentUrl;
                else setMessage(json.paymentsEnabled ? t.reservedOk : `${t.reservedOk} ${t.paymentsOff}`);
                setReserveLot(null);
              });
            }}
          >
            <h3 className="font-display text-2xl tracking-tight">
              {t.reserve} · {reserveLot.code}
            </h3>
            <p className="mt-2 text-sm text-[#5C5852]">{t.reserveLead}</p>
            {!data.paymentsEnabled ? <p className="mt-2 text-sm text-[#5C5852]">{t.paymentsOff}</p> : null}
            <div className="mt-4 grid gap-3">
              <input name="name" required placeholder={t.name} className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
              <input name="email" required type="email" placeholder={t.email} className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
              <input name="phone" required placeholder={t.phone} className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
            </div>
            <div className="mt-4 flex gap-2">
              <button type="button" onClick={() => setReserveLot(null)} className="rounded-full border border-[#E7E3DC] px-4 py-2 text-sm">
                {t.close}
              </button>
              <button type="submit" className="rounded-full bg-[#111111] px-4 py-2 text-sm font-semibold text-white">
                {t.send}
              </button>
            </div>
          </form>
        </div>
      ) : null}

      <p className="sr-only">{title}</p>
    </div>
  );
}
