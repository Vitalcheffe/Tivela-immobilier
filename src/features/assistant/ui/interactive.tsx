'use client';

import { useState, type FormEvent } from 'react';
import { assistantUICopy } from './copy';
import type { AssistantAction } from '../actions';
import type { AssistantLocale } from '../language';
import { quizAnswersToSummary, type NormalizedBuyerQuiz } from '../quiz';
import {
  DEFAULT_MORTGAGE_RATE,
  computeMortgage,
  computeNotaryFees,
  computeUaeFees
} from '@/components/simulator/calc';
import { Price } from '@/components/ui/Price';

/* ------------------------------------------------------------------ */
/* Cartes interactives : quiz, contact, visite, financement.           */
/* Elles exécutent l'action elles-mêmes (route /api/assistant/action   */
/* ou calcul local pur), puis informent le modèle via onAction —       */
/* le modèle sait ce qui est fait sans jamais le refaire.              */
/* ------------------------------------------------------------------ */

export type CardActionSender = (action: AssistantAction, summaryText: string) => void;

const CARD = 'rounded-2xl border border-[#E7E1D8] bg-white p-3.5';
const EYEBROW = 'text-[10px] uppercase tracking-[0.16em] text-[#5C5852]';
const INPUT =
  'w-full min-h-11 rounded-xl border border-[#D8D3C8] bg-white px-3 text-base outline-none focus:border-[#111111]';
const BTN_DARK =
  'inline-flex min-h-11 items-center justify-center rounded-xl bg-[#111111] px-4 text-sm font-semibold text-white disabled:opacity-40';
const BTN_GHOST =
  'inline-flex min-h-11 items-center justify-center rounded-xl border border-[#E7E1D8] bg-white px-4 text-sm font-semibold disabled:opacity-40';

/* ---------------------------- QUIZ ---------------------------- */

type QuizAnswers = Record<string, string | string[] | number | undefined>;

export function QuizCard({
  quiz,
  locale,
  onAction
}: {
  quiz: NormalizedBuyerQuiz;
  locale: AssistantLocale;
  onAction: CardActionSender;
}) {
  const copy = assistantUICopy(locale);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<QuizAnswers>({});
  const [draft, setDraft] = useState<string>('');
  const [draftMulti, setDraftMulti] = useState<string[]>([]);
  const [sent, setSent] = useState(false);

  const total = quiz.questions.length;
  const question = quiz.questions[index];
  const isLast = index === total - 1;

  function next() {
    setDraft('');
    setDraftMulti([]);
    setIndex((i) => Math.min(i + 1, total - 1));
  }

  function answerSingle(value: string) {
    setAnswers((prev) => ({ ...prev, [question.id]: value }));
    next();
  }

  function validate() {
    if (question.type === 'multi') {
      setAnswers((prev) => ({ ...prev, [question.id]: draftMulti }));
      next();
    } else if (question.type === 'number' || question.type === 'budget') {
      const num = Number(draft.replace(/[\s,]/g, ''));
      if (!Number.isFinite(num)) return;
      setAnswers((prev) => ({ ...prev, [question.id]: num }));
      next();
    } else if (question.type === 'text') {
      if (draft.trim().length < 1) return;
      setAnswers((prev) => ({ ...prev, [question.id]: draft.trim() }));
      next();
    }
  }

  function finish() {
    const finalAnswers = { ...answers };
    if (question.type === 'multi' && draftMulti.length) finalAnswers[question.id] = draftMulti;
    if ((question.type === 'number' || question.type === 'budget') && draft && Number.isFinite(Number(draft.replace(/[\s,]/g, '')))) {
      finalAnswers[question.id] = Number(draft.replace(/[\s,]/g, ''));
    }
    if (question.type === 'text' && draft.trim()) finalAnswers[question.id] = draft.trim();
    setAnswers(finalAnswers);
    setSent(true);
    onAction(
      { type: 'quiz_answers', intent: quiz.intent, city: quiz.city, answers: finalAnswers },
      quizAnswersToSummary(quiz, finalAnswers, locale)
    );
  }

  if (sent) {
    return (
      <div className={CARD}>
        <p className="text-sm font-semibold">{copy.quiz.done}</p>
        <p className="mt-1 text-xs text-[#6B6B6B]">{copy.quiz.doneHint}</p>
      </div>
    );
  }

  return (
    <div className={CARD}>
      <div className="flex items-center justify-between gap-2">
        <p className={EYEBROW}>{copy.quiz.title}</p>
        <p className="text-[10px] font-semibold tabular-nums text-[#8A857D]">{copy.quiz.progress(index + 1, total)}</p>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#EFECE5]">
        <div className="h-full rounded-full bg-[#111111] transition-all duration-300" style={{ width: `${((index + 1) / total) * 100}%` }} />
      </div>

      <p className="mt-3 text-sm font-semibold leading-snug">{question.question}</p>
      {question.why ? <p className="mt-1 text-[11px] text-[#8A857D]">{copy.quiz.why} {question.why}</p> : null}

      {(question.type === 'single' || question.type === 'multi') && question.options ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {question.options.map((option) => {
            const selected = question.type === 'single' ? false : draftMulti.includes(option.value);
            return (
              <button
                key={option.value}
                type="button"
                onClick={() =>
                  question.type === 'single'
                    ? answerSingle(option.value)
                    : setDraftMulti((prev) => (selected ? prev.filter((v) => v !== option.value) : [...prev, option.value]))
                }
                className={`min-h-11 rounded-full border px-4 text-start text-[13px] font-semibold leading-tight ${
                  selected ? 'border-[#111111] bg-[#111111] text-white' : 'border-[#E7E1D8] bg-white'
                }`}
              >
                {option.label}
                {option.hint ? <span className={`block text-[10px] font-medium ${selected ? 'text-white/70' : 'text-[#8A857D]'}`}>{option.hint}</span> : null}
              </button>
            );
          })}
        </div>
      ) : null}

      {question.type === 'multi' ? <p className="mt-1.5 text-[10px] text-[#8A857D]">{copy.quiz.multiHint}</p> : null}

      {question.type === 'number' || question.type === 'budget' || question.type === 'text' ? (
        <div className="mt-3">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            inputMode={question.type === 'text' ? 'text' : 'decimal'}
            placeholder={question.placeholder ?? copy.quiz.placeholder}
            aria-label={question.question}
            className={INPUT}
          />
          {question.type === 'budget' ? (
            <p className="mt-1 text-[10px] text-[#8A857D]">
              {copy.quiz.budgetHint} · {question.unit ?? copy.quiz.budgetUnit}
            </p>
          ) : null}
        </div>
      ) : null}

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {index > 0 ? (
          <button type="button" onClick={() => setIndex((i) => i - 1)} className={BTN_GHOST}>
            {copy.quiz.back}
          </button>
        ) : null}
        {(question.type === 'multi' || question.type === 'number' || question.type === 'budget' || question.type === 'text') &&
        !isLast ? (
          <button type="button" onClick={validate} className={BTN_DARK}>
            {copy.quiz.next}
          </button>
        ) : null}
        {isLast ? (
          <button type="button" onClick={finish} className={BTN_DARK}>
            {copy.quiz.finish}
          </button>
        ) : (
          <button type="button" onClick={next} className="inline-flex min-h-11 items-center text-xs font-semibold text-[#6B6B6B] underline underline-offset-4">
            {copy.quiz.skip}
          </button>
        )}
      </div>
    </div>
  );
}

/* --------------------------- CONTACT --------------------------- */

export function ContactCard({ locale, onAction }: { locale: AssistantLocale; onAction: CardActionSender }) {
  const copy = assistantUICopy(locale);
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [failed, setFailed] = useState(false);
  const [consent, setConsent] = useState(false);

  const looksEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.trim());

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy || name.trim().length < 2 || contact.trim().length < 6 || !consent) return;
    setBusy(true);
    setFailed(false);
    try {
      const res = await fetch('/api/assistant/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind: 'lead',
          name: name.trim(),
          [looksEmail ? 'email' : 'phone']: contact.trim(),
          message: message.trim() || undefined,
          locale,
          consent: true
        })
      });
      if (!res.ok) throw new Error('failed');
      setDone(true);
      onAction(
        { type: 'lead_captured', name: name.trim() },
        locale === 'ar' ? 'تركت بياناتي للتواصل معي.' : locale === 'en' ? 'I just left my contact details.' : 'Je viens de laisser mes coordonnées.'
      );
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className={CARD}>
        <p className="text-sm font-semibold">{copy.lead.confirmed}</p>
        <p className="mt-1 text-xs text-[#6B6B6B]">{copy.lead.confirmedHint}</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className={CARD}>
      <p className={EYEBROW}>{copy.lead.title}</p>
      <p className="mt-1 text-xs text-[#6B6B6B]">{copy.lead.hint}</p>
      <div className="mt-3 grid gap-2">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder={copy.lead.yourName} autoComplete="name" className={INPUT} aria-label={copy.lead.yourName} />
        <input value={contact} onChange={(e) => setContact(e.target.value)} placeholder={copy.lead.emailOrWhatsapp} autoComplete="email" className={INPUT} aria-label={copy.lead.emailOrWhatsapp} />
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={copy.lead.messagePlaceholder}
          rows={2}
          maxLength={600}
          className="w-full rounded-xl border border-[#D8D3C8] bg-white px-3 py-2.5 text-base outline-none focus:border-[#111111]"
          aria-label={copy.lead.message}
        />
      </div>
      <label className="mt-3 flex items-start gap-2 text-[11px] leading-relaxed text-[#5C5852]">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5" />
        <span>{copy.lead.privacy}</span>
      </label>
      {failed ? <p className="mt-2 text-xs text-[#9C3D2E]">{copy.toolFailed}</p> : null}
      <button type="submit" disabled={busy || !consent || name.trim().length < 2 || contact.trim().length < 6} className={`${BTN_DARK} mt-3 w-full`}>
        {copy.lead.submit}
      </button>
    </form>
  );
}

/* --------------------------- VISITES --------------------------- */

export interface VisitSlotShape {
  id: string;
  userId: string;
  startsAt: string;
  endsAt: string;
  timezone: string;
}

function slotLabel(startsAt: string, locale: AssistantLocale): string {
  const date = new Date(startsAt);
  const fmt = new Intl.DateTimeFormat(locale === 'ar' ? 'ar-MA-u-nu-latn' : locale === 'en' ? 'en-GB' : 'fr-FR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit'
  });
  return fmt.format(date);
}

export function VisitSlotsCard({
  output,
  locale,
  listingSlug,
  onAction
}: {
  output: { count: number; slots: VisitSlotShape[]; empty: boolean };
  locale: AssistantLocale;
  listingSlug?: string;
  onAction: CardActionSender;
}) {
  const copy = assistantUICopy(locale);
  const [slotId, setSlotId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [busy, setBusy] = useState(false);
  const [booked, setBooked] = useState<VisitSlotShape | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [consent, setConsent] = useState(false);

  const looksEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.trim());

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy || !slotId || name.trim().length < 2 || contact.trim().length < 6 || !consent) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/assistant/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind: 'visit',
          slotId,
          listingSlug,
          name: name.trim(),
          [looksEmail ? 'email' : 'phone']: contact.trim(),
          locale
        })
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (res.ok && data.ok) {
        const slot = output.slots.find((s) => s.id === slotId) ?? null;
        setBooked(slot);
        if (slot) {
          onAction(
            { type: 'visit_booked', slotId: slot.id, startsAt: slot.startsAt, name: name.trim() },
            locale === 'ar'
              ? `حجزت زيارة (${slotLabel(slot.startsAt, locale)}).`
              : locale === 'en'
                ? `I booked a visit (${slotLabel(slot.startsAt, locale)}).`
                : `J’ai réservé une visite (${slotLabel(slot.startsAt, locale)}).`
          );
        }
      } else if (data.error === 'slot_taken') {
        setError(copy.visits.slotTaken);
      } else {
        setError(copy.toolFailed);
      }
    } catch {
      setError(copy.toolFailed);
    } finally {
      setBusy(false);
    }
  }

  if (booked) {
    return (
      <div className={CARD}>
        <p className="text-sm font-semibold">{copy.visits.confirmed(slotLabel(booked.startsAt, locale))}</p>
        <p className="mt-1 text-xs text-[#6B6B6B]">{copy.visits.confirmedHint}</p>
      </div>
    );
  }

  if (output.empty) {
    return (
      <div className={CARD}>
        <p className={EYEBROW}>{copy.visits.title}</p>
        <p className="mt-2 text-sm leading-relaxed">{copy.visits.empty}</p>
        <p className="mt-1 text-xs text-[#6B6B6B]">{copy.visits.emptyHint}</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className={CARD}>
      <p className={EYEBROW}>{copy.visits.title} · {copy.visits.pick}</p>
      <div className="mt-2.5 flex flex-wrap gap-2">
        {output.slots.slice(0, 6).map((slot) => (
          <button
            key={slot.id}
            type="button"
            onClick={() => setSlotId(slot.id)}
            aria-pressed={slotId === slot.id}
            className={`min-h-11 rounded-full border px-4 text-[12px] font-semibold ${
              slotId === slot.id ? 'border-[#111111] bg-[#111111] text-white' : 'border-[#E7E1D8] bg-white'
            }`}
          >
            {slotLabel(slot.startsAt, locale)}
          </button>
        ))}
      </div>
      {slotId ? (
        <>
          <div className="mt-3 grid gap-2">
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder={copy.visits.yourName} autoComplete="name" className={INPUT} aria-label={copy.visits.yourName} />
            <input value={contact} onChange={(e) => setContact(e.target.value)} placeholder={copy.visits.emailOrPhone} autoComplete="email" className={INPUT} aria-label={copy.visits.emailOrPhone} />
          </div>
          <label className="mt-3 flex items-start gap-2 text-[11px] leading-relaxed text-[#5C5852]">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5" />
            <span>{copy.lead.privacy}</span>
          </label>
          {error ? <p className="mt-2 text-xs text-[#9C3D2E]">{error}</p> : null}
          <button type="submit" disabled={busy || !consent || name.trim().length < 2 || contact.trim().length < 6} className={`${BTN_DARK} mt-3 w-full`}>
            {copy.visits.confirm}
          </button>
        </>
      ) : null}
    </form>
  );
}

/* ------------------------- FINANCEMENT ------------------------- */

export interface MortgageShape {
  price: number;
  downPayment: number;
  loan: number;
  monthly: number;
  totalPaid: number;
  totalInterest: number;
  minNetIncome: number;
}
export interface FeesShape {
  totalFees: number;
  totalAcquisition: number;
}

export function FinancingCard({
  output,
  locale
}: {
  output: { market: 'MA' | 'AE'; indicative: boolean; fees: FeesShape; mortgage: MortgageShape };
  locale: AssistantLocale;
}) {
  const copy = assistantUICopy(locale);
  const [price, setPrice] = useState(output.mortgage.price);
  const [downPct, setDownPct] = useState(Math.round((output.mortgage.downPayment / output.mortgage.price) * 100) || 20);
  const [years, setYears] = useState(20);
  const [ratePct, setRatePct] = useState(DEFAULT_MORTGAGE_RATE);

  const mortgage = computeMortgage(price, downPct, ratePct, years);
  const fees = output.market === 'MA' ? computeNotaryFees(price) : computeUaeFees('dubai', price);
  const cur = output.market === 'MA' ? 'MAD' : 'AED';

  return (
    <div className={CARD}>
      <p className={EYEBROW}>
        {copy.financing.title} · {output.market === 'MA' ? copy.financing.marketMA : copy.financing.marketAE}
      </p>
      <div className="mt-2.5 grid grid-cols-2 gap-2">
        <label className="block">
          <span className="text-[10px] font-semibold text-[#6B6B6B]">{copy.financing.price}</span>
          <input
            type="number"
            value={price}
            min={100000}
            step={10000}
            onChange={(e) => setPrice(Math.max(100000, Number(e.target.value) || 0))}
            className={`${INPUT} mt-1`}
          />
        </label>
        <label className="block">
          <span className="text-[10px] font-semibold text-[#6B6B6B]">{copy.financing.downPayment} · {downPct}%</span>
          <input
            type="range"
            min={10}
            max={100}
            step={5}
            value={downPct}
            onChange={(e) => setDownPct(Number(e.target.value))}
            className="mt-3 w-full accent-[#111111]"
            aria-label={copy.financing.downPayment}
          />
        </label>
        <label className="block">
          <span className="text-[10px] font-semibold text-[#6B6B6B]">{copy.financing.years}</span>
          <input
            type="number"
            value={years}
            min={1}
            max={30}
            onChange={(e) => setYears(Math.min(30, Math.max(1, Number(e.target.value) || 20)))}
            className={`${INPUT} mt-1`}
          />
        </label>
        <label className="block">
          <span className="text-[10px] font-semibold text-[#6B6B6B]">{copy.financing.rate}</span>
          <input
            type="number"
            value={ratePct}
            min={0}
            max={20}
            step={0.05}
            onChange={(e) => setRatePct(Math.max(0, Number(e.target.value) || 0))}
            className={`${INPUT} mt-1`}
          />
        </label>
      </div>
      <dl className="mt-3 grid grid-cols-3 gap-1.5">
        <div className="rounded-xl bg-[#FAF9F6] px-2.5 py-2">
          <dt className="text-[9px] uppercase tracking-wide text-[#6B6B6B]">{copy.financing.monthly}</dt>
          <dd className="mt-0.5 text-[13px] font-bold tabular-nums" dir="ltr">
            <Price amount={mortgage.monthly} from={cur} compact />
          </dd>
        </div>
        <div className="rounded-xl bg-[#FAF9F6] px-2.5 py-2">
          <dt className="text-[9px] uppercase tracking-wide text-[#6B6B6B]">{copy.financing.fees}</dt>
          <dd className="mt-0.5 text-[13px] font-bold tabular-nums" dir="ltr">
            <Price amount={fees.totalFees} from={cur} compact />
          </dd>
        </div>
        <div className="rounded-xl bg-[#FAF9F6] px-2.5 py-2">
          <dt className="text-[9px] uppercase tracking-wide text-[#6B6B6B]">{copy.financing.totalCost}</dt>
          <dd className="mt-0.5 text-[13px] font-bold tabular-nums" dir="ltr">
            <Price amount={fees.totalAcquisition} from={cur} compact />
          </dd>
        </div>
      </dl>
      <p className="mt-2 text-[10px] text-[#8A857D]">{copy.financing.indicative}</p>
    </div>
  );
}

/* ------------------------- ÉLIGIBILITÉ ------------------------- */

export interface EligibilityShape {
  indicative: boolean;
  moroccoDebtRatio: number;
  capacity: { monthlyCapacity: number; maxLoan: number; maxPrice: number } | null;
  goldenVisa: { eligible: boolean; gapAed: number; note: string } | null;
}

export function EligibilityCard({ output, locale }: { output: EligibilityShape; locale: AssistantLocale }) {
  const copy = assistantUICopy(locale);
  return (
    <div className={CARD}>
      <p className={EYEBROW}>{copy.eligibility.title}</p>
      <div className="mt-2.5 grid gap-2">
        {output.capacity ? (
          <div className="rounded-xl bg-[#FAF9F6] px-3 py-2.5">
            <p className="text-[10px] uppercase tracking-wide text-[#6B6B6B]">{copy.eligibility.capacity}</p>
            <p className="mt-0.5 text-sm font-bold tabular-nums" dir="ltr">
              ≈ <Price amount={output.capacity.maxPrice} from="MAD" compact />
            </p>
            <p className="mt-0.5 text-[10px] text-[#8A857D]">
              {copy.eligibility.debtRatio} {Math.round(output.moroccoDebtRatio * 100)}%
            </p>
          </div>
        ) : null}
        {output.goldenVisa ? (
          <div className={`rounded-xl px-3 py-2.5 ${output.goldenVisa.eligible ? 'bg-[#EAF1EC]' : 'bg-[#FAF9F6]'}`}>
            <p className="text-[10px] uppercase tracking-wide text-[#6B6B6B]">{copy.eligibility.goldenVisa}</p>
            <p className={`mt-0.5 text-sm font-bold ${output.goldenVisa.eligible ? 'text-[#2A7A4F]' : ''}`}>
              {output.goldenVisa.eligible ? copy.eligibility.visaEligible : copy.eligibility.visaGap.replace('{gap}', Math.round(output.goldenVisa.gapAed).toLocaleString('fr-FR'))}
            </p>
            <p className="mt-1 text-[10px] leading-relaxed text-[#8A857D]">{copy.eligibility.visaNote}</p>
          </div>
        ) : null}
      </div>
      <p className="mt-2 text-[10px] text-[#8A857D]">{copy.eligibility.indicative}</p>
    </div>
  );
}
