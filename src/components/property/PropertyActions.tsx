'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { MessageCircle, Send, Check } from 'lucide-react';
import { SITE } from '@/lib/constants';
import type { Property } from '@/lib/types';

export function PropertyActions({ property }: { property: Property }) {
  const t = useTranslations('property');
  const locale = useLocale() as 'fr' | 'en' | 'ar';
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const title = locale === 'ar' ? property.title_ar : locale === 'en' ? property.title_en : property.title_fr;

  const waHref = SITE.whatsappPhone
    ? `https://wa.me/${SITE.whatsappPhone}?text=${encodeURIComponent(`${t('whatsapp_prefill')} « ${title} »`)}`
    : null;

  async function onBrochure(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const name = String(fd.get('name') || '').trim();
    const email = String(fd.get('email') || '').trim();
    const phone = String(fd.get('phone') || '').trim();
    if (name.length < 2 || (!email && phone.length < 6)) {
      setError(locale === 'en' ? 'Add a name and an email or phone.' : locale === 'ar' ? 'أدخل اسماً وبريداً أو هاتفاً.' : 'Indiquez un nom et un email ou un téléphone.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email: email || null,
          phone: phone || null,
          interest: (fd.get('visit') ? `Visite privée — ${title}` : title).slice(0, 600),
          interest_property: property.slug,
          source: fd.get('visit') ? 'rdv' : 'brochure'
        })
      });
      if (!res.ok) {
        setError(locale === 'en' ? 'The request could not be sent.' : locale === 'ar' ? 'تعذّر إرسال الطلب.' : 'La demande n’a pas pu être envoyée.');
        return;
      }
      setSent(true);
      form.reset();
    } catch {
      setError(locale === 'en' ? 'The request could not be sent.' : locale === 'ar' ? 'تعذّر إرسال الطلب.' : 'La demande n’a pas pu être envoyée.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-4">
      {waHref ? (
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary w-full"
          onClick={() => {
            void fetch('/api/analytics/events', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ event: 'whatsapp_click', listing_slug: property.slug })
            });
          }}
        >
          <MessageCircle size={16} />
          {t('whatsapp_cta')}
        </a>
      ) : (
        <button type="button" onClick={() => window.dispatchEvent(new CustomEvent('tivela:open-concierge'))} className="btn-primary w-full">
          <MessageCircle size={16} />
          {t('whatsapp_cta')}
        </button>
      )}

      <div className="card p-5">
        {error ? <p className="mb-3 text-sm text-red-700">{error}</p> : null}
        {sent ? (
          <div className="flex items-center gap-3 py-2">
            <span className="w-9 h-9 rounded-full bg-yield-soft grid place-items-center">
              <Check size={16} className="text-yield" />
            </span>
            <p className="text-sm">{t('brochure_success')}</p>
          </div>
        ) : (
          <form onSubmit={onBrochure} className="space-y-3">
            <p className="font-bold">{t('brochure_title')}</p>
            <input name="name" required minLength={2} placeholder={t('brochure_name')} className="input" autoComplete="name" />
            <input name="email" type="email" required placeholder={t('brochure_email')} className="input" autoComplete="email" />
            <input name="phone" type="tel" placeholder={t('brochure_phone')} className="input" autoComplete="tel" />
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="visit" value="1" />
              {t('visit_cta')}
            </label>
            <button type="submit" disabled={busy} className="btn-secondary w-full disabled:opacity-50">
              <Send size={14} />
              {t('brochure_cta')}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
