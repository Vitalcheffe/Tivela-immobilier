'use client';

import { useEffect } from 'react';
import { X } from 'lucide-react';
import { offMarketCopy } from './copy';
import { pickText } from './tiers';
import type { OffMarketDossier } from './adapter';
import { whatsappHref, type OffMarketLocale } from './locale';
import type { VaultSession } from './vault';

/**
 * Dossier confidentiel — ne rend que les champs réels du bien d'exception
 * (titre, ville, description, prix, surface). L'adresse, les plans et la
 * motivation vendeur restent échangés par le desk, jamais affichés ici.
 */
export function ConfidentialDossier({
  locale,
  dossier,
  session,
  onClose
}: {
  locale: OffMarketLocale;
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
          <h2 className="font-display text-3xl tracking-tight text-[#111111] md:text-5xl">{title}</h2>
          <p className="mt-3 text-sm text-[#5C5852]">{dossier.city}</p>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#5C5852]">{pickText(locale, dossier.teaser)}</p>

          {(dossier.price != null || dossier.surfaceMin != null || dossier.surfaceMax != null) && (
            <dl className="mt-6 grid gap-3 sm:grid-cols-2">
              {dossier.price != null ? (
                <div className="rounded-2xl border border-[#E7E3DC] bg-white px-4 py-3">
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C5852]">{copy.priceTier}</dt>
                  <dd className="mt-1 text-lg font-semibold tabular-nums text-[#111111]" dir="ltr">
                    {new Intl.NumberFormat(locale === 'ar' ? 'ar-MA' : locale === 'en' ? 'en-GB' : 'fr-MA').format(
                      dossier.price
                    )}{' '}
                    {dossier.currency}
                  </dd>
                </div>
              ) : null}
              {dossier.surfaceMin != null || dossier.surfaceMax != null ? (
                <div className="rounded-2xl border border-[#E7E3DC] bg-white px-4 py-3">
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C5852]">{copy.surface}</dt>
                  <dd className="mt-1 text-lg font-semibold tabular-nums text-[#111111]" dir="ltr">
                    {dossier.surfaceMin != null && dossier.surfaceMax != null
                      ? `${dossier.surfaceMin}–${dossier.surfaceMax} m²`
                      : dossier.surfaceMin != null
                        ? `${dossier.surfaceMin} m²`
                        : `${dossier.surfaceMax} m²`}
                  </dd>
                </div>
              ) : null}
            </dl>
          )}

          <section className="mt-8 rounded-[24px] border border-[#E7E3DC] bg-white p-5 md:p-6">
            <p className="text-sm leading-relaxed text-[#111111]">{copy.vaultLead}</p>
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
