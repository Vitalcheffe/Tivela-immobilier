'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Send, Check } from 'lucide-react';
import { BuyMoroccoScene } from '@/components/illustrations/Scenes';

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
      /* silent */
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="py-14 bg-surface border-t border-line">
      <div className="max-w-site mx-auto px-4 md:px-6 grid gap-8 lg:grid-cols-2 items-center">
        <div>
          <p className="eyebrow mb-2">{t('rdvEyebrow')}</p>
          <h2 className="font-display text-3xl font-bold">{t('rdvTitle')}</h2>
          <p className="mt-3 text-muted">{t('rdvSubtitle')}</p>
          <BuyMoroccoScene className="w-64 mt-6" />
        </div>
        {sent ? (
          <div className="card p-6 flex items-center gap-3">
            <Check className="text-yield" />
            <p>{t('rdv_success')}</p>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="card p-6 space-y-3">
            <input name="name" required minLength={2} placeholder={t('rdv_name')} className="input" />
            <input name="phone" required type="tel" placeholder={t('rdv_phone')} className="input" />
            <textarea name="interest" rows={3} placeholder={t('rdv_placeholder')} className="input resize-none" />
            <button type="submit" disabled={busy} className="btn-primary w-full">
              {t('rdv_cta')} <Send size={14} />
            </button>
            <p className="text-[11px] text-muted">{t('rdv_consent')}</p>
          </form>
        )}
      </div>
    </section>
  );
}
