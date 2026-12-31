'use client';

import { useState } from 'react';

type Locale = 'fr' | 'en' | 'ar';

export function ReportSubscribeForm({ locale }: { locale: Locale }) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'ok' | 'error'>('idle');
  const label = locale === 'en' ? 'Email for the monthly report' : locale === 'ar' ? 'البريد لتقرير السوق الشهري' : 'E-mail pour le rapport mensuel';
  const cta = locale === 'en' ? 'Subscribe' : locale === 'ar' ? 'اشترك' : 'S’abonner';
  const ok = locale === 'en' ? 'Subscription saved.' : locale === 'ar' ? 'تم حفظ الاشتراك.' : 'Abonnement enregistré.';
  const placeholder = locale === 'en' ? 'Your email' : locale === 'ar' ? 'بريدك الإلكتروني' : 'Votre e-mail';
  const error = locale === 'en' ? 'Subscription unavailable.' : locale === 'ar' ? 'الاشتراك غير متاح.' : 'Abonnement indisponible.';

  return (
    <form
      className="mt-6 flex flex-col gap-3 sm:flex-row"
      onSubmit={async (event) => {
        event.preventDefault();
        const response = await fetch('/api/rapport-marche/subscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, locale })
        });
        setStatus(response.ok ? 'ok' : 'error');
      }}
    >
      <label className="sr-only" htmlFor="report-email">{label}</label>
      <input
        id="report-email"
        type="email"
        required
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder={placeholder}
        className="w-full min-h-11 rounded-full border border-[#E7E3DC] px-4 py-2.5 text-base outline-none focus:border-[#111111]"
      />
      <button type="submit" className="min-h-11 rounded-full bg-[#111111] px-5 py-2.5 text-sm font-semibold text-white">
        {cta}
      </button>
      {status === 'ok' ? <p className="text-sm">{ok}</p> : null}
      {status === 'error' ? <p className="text-sm text-[#5C5852]">{error}</p> : null}
    </form>
  );
}
