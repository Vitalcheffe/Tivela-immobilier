'use client';

import { useMemo, useState } from 'react';
import { CONTACT_SUBJECTS, contactInterest, type ContactSubject } from '@/lib/contact';

type Locale = 'fr' | 'en' | 'ar';

const COPY = {
  fr: {
    title: 'Écrire à Tivela',
    lead: 'Un message court suffit. Indiquez un téléphone ou un email.',
    name: 'Nom',
    phone: 'Téléphone',
    email: 'Email',
    subject: 'Objet',
    message: 'Message',
    messageHint: 'Ville, budget ou question. Facultatif.',
    send: 'Envoyer',
    sending: 'Envoi en cours…',
    successTitle: 'Message reçu',
    success: 'Votre demande est enregistrée. L’équipe Tivela vous répond sous 24 h.',
    again: 'Envoyer un autre message',
    error: 'L’envoi a échoué. Réessayez dans un instant.',
    rate: 'Trop de demandes depuis cette connexion. Réessayez plus tard.',
    nameError: 'Indiquez votre nom.',
    subjectError: 'Choisissez un objet.',
    contactError: 'Indiquez un téléphone ou un email.',
    emailError: 'Cet email n’est pas valide.',
    phoneError: 'Ce téléphone est trop court.',
    subjects: {
      buy: 'Acheter',
      sell: 'Vendre',
      rent: 'Louer',
      partner: 'Agence ou promoteur',
      press: 'Presse'
    }
  },
  en: {
    title: 'Write to Tivela',
    lead: 'A short note is enough. Leave a phone number or an email.',
    name: 'Name',
    phone: 'Phone',
    email: 'Email',
    subject: 'Subject',
    message: 'Message',
    messageHint: 'City, budget or question. Optional.',
    send: 'Send',
    sending: 'Sending…',
    successTitle: 'Message received',
    success: 'Your request is saved. The Tivela team replies within 24 hours.',
    again: 'Send another message',
    error: 'The message could not be sent. Try again shortly.',
    rate: 'Too many requests from this connection. Try again later.',
    nameError: 'Enter your name.',
    subjectError: 'Choose a subject.',
    contactError: 'Enter a phone number or an email.',
    emailError: 'This email is not valid.',
    phoneError: 'This phone number is too short.',
    subjects: {
      buy: 'Buy',
      sell: 'Sell',
      rent: 'Rent',
      partner: 'Agency or developer',
      press: 'Press'
    }
  },
  ar: {
    title: 'اكتب إلى تيڤيلا',
    lead: 'رسالة قصيرة تكفي. اترك هاتفاً أو بريداً إلكترونياً.',
    name: 'الاسم',
    phone: 'الهاتف',
    email: 'البريد الإلكتروني',
    subject: 'الموضوع',
    message: 'الرسالة',
    messageHint: 'المدينة أو الميزانية أو السؤال. اختياري.',
    send: 'إرسال',
    sending: 'جارٍ الإرسال…',
    successTitle: 'تم استلام الرسالة',
    success: 'طُلبك مسجّل. يرد فريق تيڤيلا خلال 24 ساعة.',
    again: 'إرسال رسالة أخرى',
    error: 'تعذّر الإرسال. أعد المحاولة بعد لحظات.',
    rate: 'طلبات كثيرة من هذا الاتصال. أعد المحاولة لاحقاً.',
    nameError: 'أدخل اسمك.',
    subjectError: 'اختر موضوعاً.',
    contactError: 'أدخل هاتفاً أو بريداً إلكترونياً.',
    emailError: 'هذا البريد غير صالح.',
    phoneError: 'رقم الهاتف قصير جداً.',
    subjects: {
      buy: 'شراء',
      sell: 'بيع',
      rent: 'كراء',
      partner: 'وكالة أو مطوّر',
      press: 'صحافة'
    }
  }
} as const;

type FieldErrors = Partial<Record<'name' | 'subject' | 'contact' | 'email' | 'phone', string>>;

export function ContactForm({ locale }: { locale: Locale }) {
  const t = COPY[locale];
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState<ContactSubject | ''>('');
  const [message, setMessage] = useState('');
  const [company, setCompany] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [formError, setFormError] = useState('');

  const emailOk = useMemo(() => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()), [email]);

  function validate(): FieldErrors {
    const next: FieldErrors = {};
    if (name.trim().length < 2) next.name = t.nameError;
    if (!subject) next.subject = t.subjectError;
    if (!phone.trim() && !email.trim()) next.contact = t.contactError;
    if (email.trim() && !emailOk) next.email = t.emailError;
    if (phone.trim() && phone.replace(/\D/g, '').length < 6) next.phone = t.phoneError;
    return next;
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = validate();
    setErrors(next);
    setFormError('');
    if (Object.keys(next).length > 0 || !subject) return;

    setBusy(true);
    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim() || null,
          email: email.trim() || null,
          interest: contactInterest(subject, message),
          source: 'web',
          company
        })
      });
      if (response.status === 429) {
        setFormError(t.rate);
        return;
      }
      if (!response.ok) {
        setFormError(t.error);
        return;
      }
      setSent(true);
    } catch {
      setFormError(t.error);
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <div className="rounded-[28px] border border-[#E7E3DC] bg-white p-6 md:p-8" role="status">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5C5852]">{t.successTitle}</p>
        <p className="mt-3 font-display text-3xl font-semibold tracking-tight">{t.successTitle}</p>
        <p className="mt-3 max-w-md text-sm leading-6 text-[#5C5852]">{t.success}</p>
        <button
          type="button"
          className="btn-secondary mt-6"
          onClick={() => {
            setSent(false);
            setName('');
            setPhone('');
            setEmail('');
            setSubject('');
            setMessage('');
            setErrors({});
          }}
        >
          {t.again}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="relative rounded-[28px] border border-[#E7E3DC] bg-white p-5 md:p-8">
      <h2 className="font-display text-3xl font-semibold tracking-tight">{t.title}</h2>
      <p className="mt-2 text-sm leading-6 text-[#5C5852]">{t.lead}</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-semibold">
          {t.name}
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            onBlur={() => setErrors((prev) => ({ ...prev, name: name.trim().length < 2 ? t.nameError : undefined }))}
            className="input mt-2"
            autoComplete="name"
            aria-invalid={Boolean(errors.name)}
          />
          {errors.name ? <span className="mt-1 block text-xs font-medium text-[#8A3B32]">{errors.name}</span> : null}
        </label>
        <label className="block text-sm font-semibold">
          {t.phone}
          <input
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            className="input mt-2"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            aria-invalid={Boolean(errors.phone || errors.contact)}
          />
          {errors.phone ? <span className="mt-1 block text-xs font-medium text-[#8A3B32]">{errors.phone}</span> : null}
        </label>
      </div>

      <label className="mt-4 block text-sm font-semibold">
        {t.email}
        <input
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="input mt-2"
          type="email"
          inputMode="email"
          autoComplete="email"
          aria-invalid={Boolean(errors.email || errors.contact)}
        />
        {errors.email ? <span className="mt-1 block text-xs font-medium text-[#8A3B32]">{errors.email}</span> : null}
        {errors.contact ? <span className="mt-1 block text-xs font-medium text-[#8A3B32]">{errors.contact}</span> : null}
      </label>

      <fieldset className="mt-5">
        <legend className="text-sm font-semibold">{t.subject}</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {CONTACT_SUBJECTS.map((id) => {
            const selected = subject === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setSubject(id);
                  setErrors((prev) => ({ ...prev, subject: undefined }));
                }}
                className={`min-h-11 rounded-full px-4 text-sm font-semibold ${selected ? 'bg-[#111111] text-white' : 'border border-[#E7E3DC] bg-[#FAF9F6] text-[#111111]'}`}
                aria-pressed={selected}
              >
                {t.subjects[id]}
              </button>
            );
          })}
        </div>
        {errors.subject ? <p className="mt-2 text-xs font-medium text-[#8A3B32]">{errors.subject}</p> : null}
      </fieldset>

      <label className="mt-5 block text-sm font-semibold">
        {t.message}
        <textarea
          value={message}
          onChange={(event) => setMessage(event.target.value.slice(0, 500))}
          rows={4}
          className="input mt-2 resize-none"
          placeholder={t.messageHint}
        />
      </label>

      <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
        <label>
          Company
          <input tabIndex={-1} autoComplete="off" value={company} onChange={(event) => setCompany(event.target.value)} />
        </label>
      </div>

      {formError ? <p className="mt-4 text-sm text-[#8A3B32]" role="alert">{formError}</p> : null}

      <button type="submit" disabled={busy} className="btn-primary mt-6 min-h-11 w-full disabled:opacity-60">
        {busy ? t.sending : t.send}
      </button>
    </form>
  );
}
