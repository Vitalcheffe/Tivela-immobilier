'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { MessageCircle, X, SendHorizontal } from 'lucide-react';

interface Msg {
  role: 'user' | 'assistant';
  content: string;
}

const AR_RE = /[\u0600-\u06FF]/;

export function ConciergeWidget() {
  const t = useTranslations('concierge');
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [engine, setEngine] = useState<'llm' | 'fallback' | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Ouverture externe (sticky bar mobile des fiches programme)
  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener('tivela:open-concierge', onOpen);
    return () => window.removeEventListener('tivela:open-concierge', onOpen);
  }, []);

  useEffect(() => {
    if (open && messages.length === 0) {
      setMessages([{ role: 'assistant', content: t('greeting') }]);
    }
  }, [open, messages.length, t]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, busy]);

  async function send() {
    const text = input.trim();
    if (!text || busy) return;
    const next: Msg[] = [...messages, { role: 'user', content: text }];
    setMessages(next);
    setInput('');
    setBusy(true);
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: next })
      });
      const data = await res.json();
      if (data?.reply) {
        setEngine(data.engine ?? null);
        setMessages([...next, { role: 'assistant', content: data.reply }]);
      }
    } catch {
      setMessages([...next, { role: 'assistant', content: '—' }]);
    } finally {
      setBusy(false);
    }
  }

  const panelDir = locale === 'ar' ? 'rtl' : 'ltr';

  return (
    <>
      {/* Bouton flottant */}
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label={t('title')}
        className={`concierge-fab fixed bottom-5 end-5 z-[70] flex items-center justify-center w-14 h-14 rounded-full border transition-all duration-500 ${
          open
            ? 'bg-charcoal border-brass/40 rotate-0'
            : 'bg-obsidian/85 backdrop-blur border-limestone/20 hover:border-brass/60 shadow-lift'
        }`}
      >
        {open ? <X size={20} className="text-alabaster" /> : <MessageCircle size={22} className="text-brass" />}
      </button>

      {/* Panneau */}
      <div
        dir={panelDir}
        className={`concierge-panel fixed z-[69] bottom-[88px] end-5 w-[min(400px,calc(100vw-40px))] transition-all duration-500 origin-bottom ${
          open ? 'opacity-100 translate-y-0 pointer-events-auto' : 'opacity-0 translate-y-4 pointer-events-none'
        }`}
      >
        <div className="rounded-[4px] border border-limestone/15 bg-charcoal shadow-lift overflow-hidden flex flex-col h-[520px] max-h-[70vh]">
          <div className="px-5 py-4 bg-charcoal-2 border-b border-limestone/10 flex items-center justify-between">
            <div>
              <p className="text-[13px] font-semibold text-alabaster tracking-wide">{t('title')}</p>
              <p className="text-[10px] tracking-[0.18em] uppercase text-brass mt-0.5">{t('subtitle')}</p>
            </div>
          </div>

          <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
            {messages.map((m, i) => {
              const isAr = AR_RE.test(m.content);
              return (
                <div key={i} dir={isAr ? 'rtl' : 'ltr'} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[85%] px-3.5 py-2.5 text-[13px] leading-relaxed whitespace-pre-wrap rounded-[4px] ${
                      m.role === 'user'
                        ? 'bg-brass/15 text-alabaster border border-brass/25'
                        : 'bg-obsidian/70 text-alabaster/90 border border-limestone/10'
                    }`}
                  >
                    {m.content}
                  </div>
                </div>
              );
            })}
            {busy ? (
              <div className="flex justify-start">
                <div className="px-4 py-3 rounded-[4px] bg-obsidian/70 border border-limestone/10 flex gap-1.5">
                  {[0, 1, 2].map((d) => (
                    <span
                      key={d}
                      className="w-1.5 h-1.5 rounded-full bg-brass animate-pulse"
                      style={{ animationDelay: `${d * 180}ms` }}
                    />
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          <div className="px-3.5 pb-2 pt-1">
            <p className="text-[9.5px] text-slate/70 leading-tight">
              {engine === 'fallback' ? t('scoreNotice') : t('note')}
            </p>
          </div>

          <form
            className="p-3 border-t border-limestone/10 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t('placeholder')}
              className="input-dark !py-2.5 text-[13px]"
              dir={panelDir}
            />
            <button
              type="submit"
              disabled={busy || !input.trim()}
              aria-label={t('send')}
              className="shrink-0 w-11 rounded-[3px] bg-brass text-obsidian hover:bg-brass-deep hover:text-alabaster transition-colors disabled:opacity-40 flex items-center justify-center"
            >
              <SendHorizontal size={16} className={panelDir === 'rtl' ? '-scale-x-100' : ''} />
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
