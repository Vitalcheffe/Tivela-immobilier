'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Send, Check } from 'lucide-react';

export function ContactForm() {
  const t = useTranslations('contact');
  const tHome = useTranslations('home');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    setBusy(true);
    try {
      await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: fd.get('name'),
          phone: fd.get('phone'),
          email: fd.get('email'),
          interest: fd.get('interest'),
          source: 'rdv'
        })
      });
      setSent(true);
      form.reset();
    } catch {
      /* silencieux */
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <div className="rounded-[4px] border border-brass/40 bg-charcoal p-10 flex flex-col items-center text-center gap-5">
        <span className="w-12 h-12 rounded-full bg-brass/15 border border-brass/40 flex items-center justify-center">
          <Check size={22} className="text-brass" />
        </span>
        <p className="text-[16px] text-alabaster">{t('success')}</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="rounded-[4px] border border-limestone/15 bg-charcoal p-6 md:p-9 space-y-5">
      <p className="font-display text-2xl text-alabaster">{t('form_title')}</p>
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="c-name" className="field-label">{tHome('rdv_name')}</label>
          <input id="c-name" name="name" required minLength={2} className="input-dark" autoComplete="name" />
        </div>
        <div>
          <label htmlFor="c-phone" className="field-label">{tHome('rdv_phone')}</label>
          <input id="c-phone" name="phone" required type="tel" className="input-dark" autoComplete="tel" />
        </div>
      </div>
      <div>
        <label htmlFor="c-email" className="field-label">{t('email')}</label>
        <input id="c-email" name="email" type="email" className="input-dark" autoComplete="email" />
      </div>
      <div>
        <label htmlFor="c-interest" className="field-label">{tHome('rdv_interest')}</label>
        <textarea id="c-interest" name="interest" rows={4} placeholder={tHome('rdv_placeholder')} className="input-dark resize-none" />
      </div>
      <button type="submit" disabled={busy} className="btn-primary w-full !justify-center disabled:opacity-50">
        {tHome('rdv_cta')} <Send size={14} />
      </button>
      <p className="text-[10.5px] text-slate/70 leading-relaxed">{tHome('rdv_consent')}</p>
    </form>
  );
}
