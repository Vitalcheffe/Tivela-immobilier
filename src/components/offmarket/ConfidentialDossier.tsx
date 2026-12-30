'use client';

import { useEffect } from 'react';
import Image from 'next/image';
import { X } from 'lucide-react';
import { offMarketCopy } from './copy';
import { formatVaultPrice, pickText, type OffMarketDossier } from './dossiers';
import { whatsappHref, type OffMarketCurrency, type OffMarketLocale } from './locale';
import type { VaultSession } from './vault';

export function ConfidentialDossier({
  locale,
  currency,
  dossier,
  session,
  onClose
}: {
  locale: OffMarketLocale;
  currency: OffMarketCurrency;
  dossier: OffMarketDossier;
  session: VaultSession;
  onClose: () => void;
}) {
  const copy = offMarketCopy(locale);
  const title = pickText(locale, dossier.title);
  const wa = whatsappHref(`${copy.whatsappPrefill} · ${title} · ${session.accessId} · ${session.buyerName}`);
  const watermark = `${session.buyerName} · ${session.accessId}`;

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[85] overflow-y-auto bg-[#FAF9F6]">
      <div className="sticky top-0 z-20 border-b border-[#E7E3DC] bg-[#FAF9F6]/95 px-4 py-3 backdrop-blur-sm md:px-8">
        <div className="mx-auto flex max-w-[1080px] items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">{copy.dossierEyebrow}</p>
            <p className="text-sm font-semibold text-[#111111]">{title}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E7E3DC] bg-white"
            aria-label={copy.close}
          >
            <X size={16} />
          </button>
        </div>
      </div>

      <article className="relative mx-auto max-w-[1080px] px-4 py-8 md:px-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden opacity-[0.09]"
          style={{
            backgroundImage: `repeating-linear-gradient(-24deg, transparent 0 72px, rgba(17,17,17,0.0) 72px 73px)`,
          }}
        >
          <div className="absolute inset-[-20%] flex flex-col gap-16">
            {Array.from({ length: 14 }).map((_, index) => (
              <p key={index} className="whitespace-nowrap text-sm font-semibold uppercase tracking-[0.28em] text-[#111111]">
                {Array.from({ length: 8 }).map((__, inner) => (
                  <span key={inner} className="mx-8">
                    {watermark}
                  </span>
                ))}
              </p>
            ))}
          </div>
        </div>

        <div className="relative">
          <div className="grid gap-4 md:grid-cols-3">
            {dossier.gallery.map((src) => (
              <div key={src} className="relative h-44 overflow-hidden rounded-[24px] border border-[#E7E3DC] md:h-52">
                <Image src={src} alt={title} fill className="object-cover" sizes="(min-width: 768px) 33vw, 100vw" />
              </div>
            ))}
          </div>

          <h2 className="mt-8 font-display text-3xl tracking-tight text-[#111111] md:text-5xl">
            {title}
          </h2>
          <p className="mt-3 text-sm text-[#5C5852]">
            {pickText(locale, dossier.city)} · {pickText(locale, dossier.district)}
          </p>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#5C5852]">{pickText(locale, dossier.teaser)}</p>

          <dl className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-[#E7E3DC] bg-white px-4 py-3">
              <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C5852]">{copy.priceTier}</dt>
              <dd className="mt-1 text-lg font-semibold tabular-nums text-[#111111]">
                {formatVaultPrice(dossier.price, dossier.currency, currency, locale)}
              </dd>
            </div>
            <div className="rounded-2xl border border-[#E7E3DC] bg-white px-4 py-3">
              <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C5852]">{copy.surface}</dt>
              <dd className="mt-1 text-lg font-semibold tabular-nums text-[#111111]">
                {dossier.surfaceMin}–{dossier.surfaceMax} m²
              </dd>
            </div>
            <div className="rounded-2xl border border-[#E7E3DC] bg-white px-4 py-3">
              <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C5852]">{copy.yield}</dt>
              <dd className="mt-1 text-lg font-semibold tabular-nums text-[#111111]">{dossier.yieldNet.toFixed(1)} %</dd>
            </div>
          </dl>

          <section className="mt-8 rounded-[24px] border border-[#E7E3DC] bg-white p-5 md:p-6">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">{copy.lockedAddress}</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#111111]">{pickText(locale, dossier.address)}</p>
            <h3 className="mt-5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">{copy.lockedPlans}</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#111111]">{pickText(locale, dossier.floorplans)}</p>
            <h3 className="mt-5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">{copy.lockedMotive}</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#111111]">{pickText(locale, dossier.motivation)}</p>
          </section>

          <section className="mt-6">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">{copy.specs}</h3>
            <ul className="mt-3 space-y-2">
              {dossier.specs.map((spec) => (
                <li key={spec.fr} className="rounded-2xl border border-[#E7E3DC] bg-white px-4 py-3 text-sm text-[#111111]">
                  {pickText(locale, spec)}
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-6 rounded-[24px] border border-[#E7E3DC] bg-white p-5 md:p-6">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">{copy.corridor}</h3>
            <p className="mt-2 font-display text-2xl tabular-nums text-[#111111]">
              {formatVaultPrice(dossier.corridorLow, dossier.currency, currency, locale)}
              {' — '}
              {formatVaultPrice(dossier.corridorHigh, dossier.currency, currency, locale)}
            </p>
            <p className="mt-2 text-xs text-[#6B6B6B]">{copy.corridorNote}</p>
          </section>

          <section className="mt-6">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">{copy.comps}</h3>
            <div className="mt-3 divide-y divide-[#E7E3DC] overflow-hidden rounded-[24px] border border-[#E7E3DC] bg-white">
              {dossier.comparables.map((row) => (
                <div key={row.label.fr} className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-[#111111]">{pickText(locale, row.label)}</p>
                  <p className="text-sm font-semibold tabular-nums text-[#111111]">{pickText(locale, row.value)}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="mt-6">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">{copy.diligence}</h3>
            <ol className="mt-3 space-y-2">
              {dossier.diligence.map((item, index) => (
                <li key={item.fr} className="flex gap-3 rounded-2xl border border-[#E7E3DC] bg-white px-4 py-3 text-sm text-[#111111]">
                  <span className="font-semibold tabular-nums text-[#5C5852]">{String(index + 1).padStart(2, '0')}</span>
                  <span>{pickText(locale, item)}</span>
                </li>
              ))}
            </ol>
          </section>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              href={wa}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center rounded-full bg-[#111111] px-5 py-3 text-sm font-semibold text-white"
            >
              {copy.whatsapp}
            </a>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center rounded-full border border-[#E7E3DC] bg-white px-5 py-3 text-sm font-semibold text-[#111111]"
            >
              {copy.close}
            </button>
          </div>
        </div>
      </article>
    </div>
  );
}
