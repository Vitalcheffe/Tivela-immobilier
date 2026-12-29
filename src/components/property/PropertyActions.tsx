'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { MessageCircle, Send, Check } from 'lucide-react';
import { SITE } from '@/lib/constants';
import type { Property } from '@/lib/types';

/** Bouton WhatsApp Concierge pré-rempli + formulaire brochure privée. */
export function PropertyActions({ property }: { property: Property }) {
  const t = useTranslations('property');
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const title = locale === 'ar' ? property.title_ar : locale === 'en' ? property.title_en : property.title_fr;

  const waHref = SITE.whatsappPhone
    ? `https://wa.me/${SITE.whatsappPhone}?text=${encodeURIComponent(`${t('whatsapp_prefill')} « ${title} »`)}`
    : null;

  async function onBrochure(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setBusy(true);
    try {
      await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: fd.get('name'),
          email: fd.get('email'),
          phone: fd.get('phone') || null,
          interest_property: property.slug,
          source: 'brochure'
        })
      });
      setSent(true);
      e.currentTarget.reset();
    } catch {
      /* silencieux */
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-5">
      {waHref ? (
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary w-full !justify-center"
        >
          <MessageCircle size={16} />
          {t('whatsapp_cta')}
        </a>
      ) : null}

      <div className="rounded-[4px] border border-limestone/15 bg-charcoal p-6 md:p-7">
        {sent ? (
          <div className="flex items-center gap-3.5 py-2">
            <span className="w-9 h-9 rounded-full bg-brass/15 border border-brass/40 flex items-center justify-center shrink-0">
              <Check size={16} className="text-brass" />
            </span>
            <p className="text-[14px] text-alabaster">{t('brochure_success')}</p>
          </div>
        ) : (
          <form onSubmit={onBrochure} className="space-y-4">
            <p className="font-display text-xl text-alabaster">{t('brochure_title')}</p>
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="b-name" className="field-label">{t('brochure_name')}</label>
                <input id="b-name" name="name" required minLength={2} className="input-dark" autoComplete="name" />
              </div>
              <div>
                <label htmlFor="b-email" className="field-label">{t('brochure_email')}</label>
                <input id="b-email" name="email" type="email" required className="input-dark" autoComplete="email" />
              </div>
            </div>
            <div>
              <label htmlFor="b-phone" className="field-label">{t('brochure_phone')}</label>
              <input id="b-phone" name="phone" type="tel" className="input-dark" autoComplete="tel" />
            </div>
            <button type="submit" disabled={busy} className="btn-ghost-dark w-full !justify-center disabled:opacity-50">
              <Send size={14} />
              {t('brochure_cta')}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
