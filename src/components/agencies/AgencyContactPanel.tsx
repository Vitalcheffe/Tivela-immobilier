'use client';

import { useState } from 'react';
import { Check, Shield } from 'lucide-react';
import type { AgencyLocale } from '@/components/agencies/agency-locale';
import { MagneticButton } from '@/components/motion';

const COPY = {
  fr: {
    mandate: 'Mandat vendeur',
    contact: 'Écrire via Tivela',
    name: 'Nom',
    phone: 'WhatsApp / téléphone',
    email: 'Email',
    note: 'Votre projet en une phrase',
    privacy: 'Vos coordonnées restent masquées jusqu’à ce que vous choisissiez votre agent.',
    send: 'Envoyer via Tivela',
    sending: 'Envoi…',
    done: 'Demande transmise. Un concierge Tivela vous répond sans exposer vos coordonnées aux agences non choisies.',
    error: 'Indiquez un nom et un WhatsApp ou un email.'
  },
  en: {
    mandate: 'Seller mandate',
    contact: 'Write via Tivela',
    name: 'Name',
    phone: 'WhatsApp / phone',
    email: 'Email',
    note: 'Your project in one sentence',
    privacy: 'Your details stay hidden until you choose your agent.',
    send: 'Send via Tivela',
    sending: 'Sending…',
    done: 'Request sent. A Tivela concierge will reply without exposing your details to unselected agencies.',
    error: 'Please add a name and a WhatsApp number or email.'
  },
  ar: {
    mandate: 'تفويض بائع',
    contact: 'مراسلة عبر تيڤيلا',
    name: 'الاسم',
    phone: 'واتساب / الهاتف',
    email: 'البريد',
    note: 'مشروعك في جملة',
    privacy: 'تبقى بياناتك مخفية إلى أن تختار وكيلك.',
    send: 'إرسال عبر تيڤيلا',
    sending: 'جارٍ الإرسال…',
    done: 'تم إرسال الطلب. سيرد عليك كونسيرج تيڤيلا دون كشف بياناتك للوكالات غير المختارة.',
    error: 'أدخل اسماً ورقم واتساب أو بريداً إلكترونياً.'
  }
} as const;

export function AgencyContactPanel({
  locale,
  agencyName,
  agencySlug,
  defaultIntent = 'mandate'
}: {
  locale: AgencyLocale;
  agencyName: string;
  agencySlug: string;
  defaultIntent?: 'mandate' | 'contact';
}) {
  const t = COPY[locale];
  const [intent, setIntent] = useState<'mandate' | 'contact'>(defaultIntent);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (name.trim().length < 2 || (!phone.trim() && !email.trim())) {
      setError(t.error);
      return;
    }
    setError('');
    setBusy(true);
    const interest = [
      intent === 'mandate' ? 'Mandat agence' : 'Contact agence',
      agencyName,
      agencySlug,
      note.trim()
    ]
      .filter(Boolean)
      .join(' · ')
      .slice(0, 600);
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim() || null,
          email: email.trim() || null,
          interest,
          source: 'web'
        })
      });
      if (!res.ok) {
        setError(locale === 'en' ? 'The request could not be sent.' : locale === 'ar' ? 'تعذّر إرسال الطلب.' : 'La demande n’a pas pu être envoyée.');
        return;
      }
      setDone(true);
    } catch {
      setError(locale === 'en' ? 'The request could not be sent.' : locale === 'ar' ? 'تعذّر إرسال الطلب.' : 'La demande n’a pas pu être envoyée.');
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="rounded-[28px] border border-[#E7E3DC] bg-white p-6">
        <div className="flex items-start gap-3">
          <Check className="mt-0.5 text-[#1F7A4D]" size={18} />
          <p className="text-sm leading-relaxed">{t.done}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-[28px] border border-[#E7E3DC] bg-white p-6">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setIntent('mandate')}
          className={`rounded-full px-3 py-1.5 text-xs font-semibold ${intent === 'mandate' ? 'bg-[#111111] text-white' : 'border border-[#E7E3DC] bg-[#FAF9F6] text-[#111111]'}`}
        >
          {t.mandate}
        </button>
        <button
          type="button"
          onClick={() => setIntent('contact')}
          className={`rounded-full px-3 py-1.5 text-xs font-semibold ${intent === 'contact' ? 'bg-[#111111] text-white' : 'border border-[#E7E3DC] bg-[#FAF9F6] text-[#111111]'}`}
        >
          {t.contact}
        </button>
      </div>
      <form className="mt-5 space-y-3" onSubmit={submit}>
        <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder={t.name} autoComplete="name" />
        <input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={t.phone} autoComplete="tel" />
        <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t.email} autoComplete="email" />
        <textarea className="input min-h-[88px] resize-none" value={note} onChange={(e) => setNote(e.target.value)} placeholder={t.note} />
        <p className="flex items-start gap-2 text-xs leading-relaxed text-[#5C5852]">
          <Shield size={14} className="mt-0.5 shrink-0" />
          {t.privacy}
        </p>
        {error ? <p className="text-xs text-red-700">{error}</p> : null}
        <MagneticButton
          type="submit"
          disabled={busy}
          className="!w-full !border-transparent bg-[#111111] !tracking-normal text-white disabled:opacity-50"
        >
          {busy ? t.sending : t.send}
        </MagneticButton>
      </form>
    </div>
  );
}
