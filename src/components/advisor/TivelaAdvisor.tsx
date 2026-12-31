'use client';

import { FormEvent, useEffect, useRef, useState } from 'react';
import { useLocale } from 'next-intl';
import { usePathname } from 'next/navigation';
import { ArrowUpRight, SendHorizontal, X } from 'lucide-react';
import { asAdvisorLocale, uiCopy } from './copy';
import type { AdvisorCard, AdvisorLink, AdvisorMessage, AdvisorResponse } from './types';

interface ThreadItem extends AdvisorMessage {
  cards?: AdvisorCard[];
  links?: AdvisorLink[];
}

function looksLikeEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function TivelaAdvisor() {
  const locale = asAdvisorLocale(useLocale());
  const copy = uiCopy(locale);
  const pathname = usePathname();
  const hidden = pathname.includes('/workspace') || pathname.startsWith('/admin');
  const dir = locale === 'ar' ? 'rtl' : 'ltr';

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [thread, setThread] = useState<ThreadItem[]>([]);
  const [offerLead, setOfferLead] = useState(false);
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [whatsappUrl, setWhatsappUrl] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open && thread.length === 0) {
      setThread([{ role: 'assistant', content: copy.greeting }]);
    }
  }, [open, thread.length, copy.greeting]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [thread, busy, offerLead, whatsappUrl]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  useEffect(() => {
    const openAdvisor = () => setOpen(true);
    window.addEventListener('tivela:open-concierge', openAdvisor);
    return () => window.removeEventListener('tivela:open-concierge', openAdvisor);
  }, []);

  async function ask(text: string, lead?: { name: string; whatsapp?: string; email?: string }) {
    const trimmed = text.trim();
    if ((!trimmed && !lead) || busy) return;
    const nextThread = trimmed ? [...thread, { role: 'user' as const, content: trimmed }] : thread;
    if (trimmed) {
      setThread(nextThread);
      setInput('');
    }
    setBusy(true);
    try {
      const payloadMessages = (trimmed ? nextThread : thread).map(({ role, content }) => ({ role, content }));
      if (!lead) {
        const streamed = await fetch('/api/assistant', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages: payloadMessages, locale, stream: true })
        });
        if (streamed.ok && streamed.body && streamed.headers.get('content-type')?.includes('text/plain')) {
          setThread((prev) => [...prev, { role: 'assistant', content: '' }]);
          const reader = streamed.body.getReader();
          const decoder = new TextDecoder();
          let reply = '';
          while (true) {
            const chunk = await reader.read();
            if (chunk.done) break;
            reply += decoder.decode(chunk.value, { stream: true });
            const snapshot = reply;
            setThread((prev) => {
              const next = [...prev];
              next[next.length - 1] = { role: 'assistant', content: snapshot };
              return next;
            });
          }
          if (reply.trim()) {
            setOfferLead(true);
            return;
          }
        } else if (streamed.ok) {
          const data = (await streamed.json()) as { text?: string };
          if (data.text) {
            setThread((prev) => [...prev, { role: 'assistant', content: data.text as string }]);
            setOfferLead(true);
            return;
          }
        }
      }
      const res = await fetch('/api/advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: payloadMessages,
          locale,
          context: { route: pathname },
          lead
        })
      });
      const data = (await res.json()) as AdvisorResponse & { error?: string };
      if (!res.ok || !data.reply) {
        setThread((prev) => [...prev, { role: 'assistant', content: copy.error }]);
        return;
      }
      setThread((prev) => [...prev, { role: 'assistant', content: data.reply, cards: data.cards, links: data.links }]);
      setOfferLead(Boolean(data.offerLeadCapture));
      if (data.whatsappUrl) setWhatsappUrl(data.whatsappUrl);
    } catch {
      setThread((prev) => [...prev, { role: 'assistant', content: copy.error }]);
    } finally {
      setBusy(false);
    }
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    void ask(input);
  }

  function onLead(event: FormEvent) {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedContact = contact.trim();
    if (trimmedName.length < 2 || trimmedContact.length < 6) return;
    const lead = looksLikeEmail(trimmedContact)
      ? { name: trimmedName, email: trimmedContact }
      : { name: trimmedName, whatsapp: trimmedContact };
    void ask('', lead);
  }

  if (hidden) return null;

  return (
    <div dir={dir}>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-controls="tivela-advisor-drawer"
        aria-label={copy.pill}
        className="concierge-fab fixed z-[72] end-3 inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full border border-[#E5E1D8] bg-[#111111] px-3 py-2.5 text-[12px] font-semibold tracking-[0.08em] text-[#FAF9F6] shadow-[0_18px_40px_-24px_rgba(17,17,17,0.45)] md:end-5 md:px-4"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-[#FAF9F6]" aria-hidden />
        <span className="hidden md:inline">{copy.pill}</span>
      </button>

      <div
        className={`fixed inset-0 z-[73] transition-opacity ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
        aria-hidden={!open}
      >
        <button type="button" className="absolute inset-0 bg-black/35" aria-label={copy.close} onClick={() => setOpen(false)} tabIndex={open ? 0 : -1} />
        <aside
          id="tivela-advisor-drawer"
          role="dialog"
          aria-modal="true"
          aria-hidden={!open}
          aria-label={copy.title}
          className={`absolute inset-y-0 end-0 flex w-full max-w-[440px] flex-col bg-[#FAF9F6] text-[#111111] shadow-[-24px_0_60px_-28px_rgba(0,0,0,0.45)] transition-transform duration-300 ${
            open ? 'translate-x-0' : 'ltr:translate-x-full rtl:-translate-x-full'
          } ${open ? '' : 'invisible'}`}
        >
          <header className="flex items-start justify-between gap-4 border-b border-[#E5E1D8] bg-[#FAF9F6] px-5 py-5 text-[#111111]">
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#736E66]">{copy.subtitle}</p>
              <h2 className="mt-1 font-display text-2xl tracking-tight">{copy.title}</h2>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label={copy.close} className="rounded-full border border-[#E5E1D8] p-2">
              <X size={16} />
            </button>
          </header>

          <div className="border-b border-[#E5E1D8] bg-[#FAF9F6] px-4 py-3">
            <div className="flex flex-wrap gap-2">
              {copy.chips.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => void ask(chip)}
                  className="rounded-full border border-[#E5E1D8] bg-white px-3 py-1.5 text-left text-[12px] leading-snug text-[#2A2A2A] hover:border-[#111111]"
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>

          <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-4 py-4">

            {thread.map((item, index) => (
              <div key={`${item.role}-${index}`} className={`flex ${item.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[92%] space-y-2 ${item.role === 'user' ? 'items-end' : 'items-start'}`}>
                  <div
                    className={`whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                      item.role === 'user' ? 'bg-[#111111] text-[#FAF9F6]' : 'border border-[#E5E1D8] bg-white'
                    }`}
                  >
                    {item.content}
                  </div>
                  {item.cards?.map((card) => (
                    <article key={`${card.kind}-${card.title}`} className="rounded-2xl border border-[#E5E1D8] bg-white p-3.5">
                      {card.eyebrow ? <p className="text-[10px] uppercase tracking-[0.16em] text-[#5C5852]">{card.eyebrow}</p> : null}
                      <h3 className="mt-1 text-sm font-semibold">{card.title}</h3>
                      <dl className="mt-3 grid grid-cols-2 gap-2">
                        {card.metrics.map((metric) => (
                          <div key={metric.label} className="rounded-xl bg-[#FAF9F6] px-2.5 py-2">
                            <dt className="text-[10px] uppercase tracking-[0.12em] text-[#6B6B6B]">{metric.label}</dt>
                            <dd className="mt-0.5 text-[13px] font-semibold" dir="ltr">{metric.value}</dd>
                          </div>
                        ))}
                      </dl>
                      {card.footnote ? <p className="mt-2 text-[11px] text-[#6B6B6B]">{card.footnote}</p> : null}
                    </article>
                  ))}
                  {item.links && item.links.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {item.links.map((link) => (
                        <a
                          key={link.href}
                          href={link.href}
                          className="inline-flex items-center gap-1 rounded-full border border-[#E5E1D8] bg-white px-2.5 py-1 text-[11px] font-medium hover:border-[#111111]"
                        >
                          {link.label}
                          <ArrowUpRight size={11} />
                        </a>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>
            ))}

            {busy ? <p className="text-xs text-[#6B6B6B]">…</p> : null}

            {offerLead && !whatsappUrl ? (
              <form onSubmit={onLead} className="rounded-2xl border border-[#E5E1D8] bg-white p-4">
                <p className="text-[11px] uppercase tracking-[0.16em] text-[#5C5852]">{copy.leadTitle}</p>
                <p className="mt-1 text-sm text-[#4A4A4A]">{copy.leadHint}</p>
                <div className="mt-3 grid gap-2">
                  <input value={name} onChange={(e) => setName(e.target.value)} placeholder={copy.name} className="input" autoComplete="name" />
                  <input
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder={copy.contact}
                    className="input"
                    autoComplete="tel"
                  />
                </div>
                <button type="submit" disabled={busy} className="btn-primary mt-3 w-full">
                  {copy.unlock}
                </button>
              </form>
            ) : null}

            {whatsappUrl ? (
              <a href={whatsappUrl} target="_blank" rel="noreferrer" className="btn-primary w-full">
                {copy.whatsapp}
              </a>
            ) : null}
          </div>

          <form onSubmit={onSubmit} className="border-t border-[#E5E1D8] bg-white p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            <div className="flex gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={copy.placeholder}
                className="input !py-2.5 text-sm"
              />
              <button
                type="submit"
                disabled={busy || !input.trim()}
                aria-label={copy.send}
                className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-[#111111] text-white disabled:opacity-40"
              >
                <SendHorizontal size={16} className={dir === 'rtl' ? '-scale-x-100' : ''} />
              </button>
            </div>
          </form>
        </aside>
      </div>
    </div>
  );
}
