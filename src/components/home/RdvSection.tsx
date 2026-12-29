'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Reveal } from '@/components/providers/Reveal';
import { Send, Check } from 'lucide-react';

export function RdvSection() {
  const t = useTranslations('home');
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
          interest: fd.get('interest'),
          source: 'rdv'
        })
      });
      setSent(true);
      form.reset();
    } catch {
      /* silencieux côté client */
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="relative py-20 md:py-28 overflow-hidden">
      <div className="absolute inset-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/media/library/morocco-05.jpg" alt="" className="h-full w-full object-cover" loading="lazy" />
        <div className="absolute inset-0 bg-obsidian/82" />
      </div>

      <div className="relative max-w-editorial mx-auto px-5 md:px-8">
        <SectionHeading eyebrow={t('rdvEyebrow')} title={t('rdvTitle')} subtitle={t('rdvSubtitle')} />

        <Reveal className="mt-10 max-w-xl">
          {sent ? (
            <div className="rounded-[4px] border border-brass/40 bg-obsidian/70 p-7 flex items-center gap-4">
              <span className="w-10 h-10 rounded-full bg-brass/15 border border-brass/40 flex items-center justify-center shrink-0">
                <Check size={18} className="text-brass" />
              </span>
              <p className="text-[15px] text-alabaster">{t('rdv_success')}</p>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="rounded-[4px] border border-limestone/15 bg-obsidian/70 backdrop-blur-md p-6 md:p-8 space-y-4">
              <div>
                <label htmlFor="rdv-name" className="field-label !text-alabaster/50">{t('rdv_name')}</label>
                <input id="rdv-name" name="name" required minLength={2} className="input-dark" autoComplete="name" />
              </div>
              <div>
                <label htmlFor="rdv-phone" className="field-label !text-alabaster/50">{t('rdv_phone')}</label>
                <input id="rdv-phone" name="phone" required type="tel" inputMode="tel" className="input-dark" autoComplete="tel" />
              </div>
              <div>
                <label htmlFor="rdv-interest" className="field-label !text-alabaster/50">{t('rdv_interest')}</label>
                <textarea id="rdv-interest" name="interest" rows={3} placeholder={t('rdv_placeholder')} className="input-dark resize-none" />
              </div>
              <button type="submit" disabled={busy} className="btn-primary w-full !justify-center disabled:opacity-50">
                {t('rdv_cta')}
                <Send size={14} />
              </button>
              <p className="text-[10.5px] text-slate/70 leading-relaxed">{t('rdv_consent')}</p>
            </form>
          )}
        </Reveal>
      </div>
    </section>
  );
}
