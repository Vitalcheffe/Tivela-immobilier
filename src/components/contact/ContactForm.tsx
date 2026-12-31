'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Send, Check } from 'lucide-react';

export function ContactForm() {
  const t = useTranslations('contact');
  const tHome = useTranslations('home');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: String(fd.get('name') || '').trim(),
          phone: String(fd.get('phone') || '').trim() || null,
          email: String(fd.get('email') || '').trim() || null,
          interest: String(fd.get('interest') || '').slice(0, 600) || null,
          source: 'rdv'
        })
      });
      if (!res.ok) {
        setError(t('error'));
        return;
      }
      setSent(true);
      form.reset();
    } catch {
      setError(t('error'));
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <div className="card p-8 flex items-center gap-3">
        <Check className="text-yield" />
        <p>{t('success')}</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="card p-6 pb-16 space-y-4 md:pb-6">
      <p className="font-bold text-lg">{t('form_title')}</p>
      <div className="grid sm:grid-cols-2 gap-3">
        <input name="name" required minLength={2} placeholder={tHome('rdv_name')} className="input" autoComplete="name" />
        <input name="phone" required type="tel" placeholder={tHome('rdv_phone')} className="input" autoComplete="tel" />
      </div>
      <input name="email" type="email" placeholder={t('email')} className="input" autoComplete="email" />
      <textarea name="interest" rows={4} placeholder={tHome('rdv_placeholder')} className="input resize-none" />
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      <button type="submit" disabled={busy} className="btn-primary w-full disabled:opacity-50">
        {tHome('rdv_cta')} <Send size={14} />
      </button>
    </form>
  );
}
