'use client';

import { useMemo, useState } from 'react';
import { SITE } from '@/lib/constants';
import { formatNumber } from '@/lib/currency';
import type { Property } from '@/lib/types';
import { propertyCopy } from './copy';
import type { PropertyLocale } from './dossier-math';

export function PrivateVisitForm({
  property,
  title,
  locale
}: {
  property: Property;
  title: string;
  locale: PropertyLocale;
}) {
  const copy = propertyCopy(locale);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const [mode, setMode] = useState<'in_person' | 'video'>('in_person');

  const priceLabel = `${formatNumber(property.base_price, locale, 0)} ${property.currency}`;
  const waText = useMemo(() => {
    if (locale === 'en') {
      return `Hello, I would like the confidential dossier for “${title}” — ref. ${property.slug} — ${priceLabel}.`;
    }
    if (locale === 'ar') {
      return `مرحباً، أرغب في الملف السري لـ «${title}» — المرجع ${property.slug} — ${priceLabel}.`;
    }
    return `Bonjour, je souhaite le dossier confidentiel pour « ${title} » — réf. ${property.slug} — ${priceLabel}.`;
  }, [locale, title, property.slug, priceLabel]);

  const waHref = SITE.whatsappPhone
    ? `https://wa.me/${SITE.whatsappPhone}?text=${encodeURIComponent(waText)}`
    : `https://wa.me/?text=${encodeURIComponent(waText)}`;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    setBusy(true);
    setError(false);
    const visitLabel = mode === 'video' ? copy.video : copy.inPerson;
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: fd.get('name'),
          email: String(fd.get('email') || '').trim() || null,
          phone: String(fd.get('phone') || '').trim() || null,
          interest: `${copy.visitTitle} — ${visitLabel} — ${title} — ${property.slug} — ${priceLabel}`.slice(0, 600),
          interest_property: property.slug,
          source: 'rdv'
        })
      });
      if (!res.ok) throw new Error('lead_failed');
      setSent(true);
      form.reset();
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section id="contact" className="border border-[#E7E3DC] bg-white">
      <div className="border-b border-[#E7E3DC] bg-[#FAF9F6] px-5 py-5 md:px-7">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">{copy.visit}</p>
        <h2 className="mt-2 font-display text-3xl font-semibold text-[#111111]">{copy.visitTitle}</h2>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-[#5C5852]">{copy.visitLead}</p>
      </div>
      <div className="grid gap-8 p-5 md:grid-cols-[1.2fr_0.8fr] md:p-7">
        {sent ? (
          <p className="text-sm leading-6 text-[#111111]">{copy.success}</p>
        ) : (
          <form onSubmit={onSubmit} className="space-y-3">
            <label className="block text-sm text-[#111111]">
              {copy.name}
              <input name="name" required minLength={2} autoComplete="name" className="mt-1 min-h-11 w-full border border-[#E7E3DC] bg-[#FAF9F6] px-3 py-2 text-base outline-none focus:border-[#111111]" />
            </label>
            <label className="block text-sm text-[#111111]">
              {copy.email}
              <input name="email" type="email" required autoComplete="email" inputMode="email" className="mt-1 min-h-11 w-full border border-[#E7E3DC] bg-[#FAF9F6] px-3 py-2 text-base outline-none focus:border-[#111111]" />
            </label>
            <label className="block text-sm text-[#111111]">
              {copy.phone}
              <input name="phone" type="tel" autoComplete="tel" inputMode="tel" className="mt-1 min-h-11 w-full border border-[#E7E3DC] bg-[#FAF9F6] px-3 py-2 text-base outline-none focus:border-[#111111]" />
            </label>
            <fieldset>
              <legend className="text-sm text-[#111111]">{copy.visitMode}</legend>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                <label className={`flex cursor-pointer items-center gap-2 border px-3 py-2 text-sm ${mode === 'in_person' ? 'border-[#111111] bg-[#FAF9F6]' : 'border-[#E7E3DC]'}`}>
                  <input type="radio" name="visitMode" checked={mode === 'in_person'} onChange={() => setMode('in_person')} />
                  {copy.inPerson}
                </label>
                <label className={`flex cursor-pointer items-center gap-2 border px-3 py-2 text-sm ${mode === 'video' ? 'border-[#111111] bg-[#FAF9F6]' : 'border-[#E7E3DC]'}`}>
                  <input type="radio" name="visitMode" checked={mode === 'video'} onChange={() => setMode('video')} />
                  {copy.video}
                </label>
              </div>
            </fieldset>
            {error ? <p className="text-sm text-[#111111]">{copy.error}</p> : null}
            <button type="submit" disabled={busy} className="inline-flex w-full items-center justify-center border border-[#111111] bg-[#111111] px-4 py-3 text-sm font-semibold text-white disabled:opacity-50">
              {busy ? copy.sending : copy.submit}
            </button>
          </form>
        )}
        <div className="flex flex-col justify-between gap-4 border border-[#E7E3DC] bg-[#FAF9F6] p-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">{property.slug}</p>
            <p className="mt-2 text-lg font-semibold text-[#111111]">{title}</p>
            <p className="mt-1 text-sm tabular-nums text-[#5C5852]" dir="ltr">{priceLabel}</p>
          </div>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              void fetch('/api/analytics/events', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ event: 'whatsapp_click', listing_slug: property.slug })
              });
            }}
            className="inline-flex items-center justify-center border border-[#111111] bg-white px-4 py-3 text-sm font-semibold text-[#111111]"
          >
            {copy.whatsapp}
          </a>
        </div>
      </div>
    </section>
  );
}
