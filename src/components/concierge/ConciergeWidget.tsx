'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useTranslations, useLocale } from 'next-intl';
import { MessageCircle, X, SendHorizontal } from 'lucide-react';

interface Msg {
  role: 'user' | 'assistant';
  content: string;
}

const AR_RE = /[\u0600-\u06FF]/;

export function ConciergeWidget({
  propertySlug,
  previewSlug,
  previewToken
}: {
  propertySlug?: string;
  previewSlug?: string;
  previewToken?: string;
} = {}) {
  const t = useTranslations('concierge');
  const locale = useLocale();
  const pathname = usePathname();
  const scopedSlug = propertySlug ?? pathname.match(/\/collection\/([^/?#]+)/)?.[1];
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [engine, setEngine] = useState<'llm' | 'fallback' | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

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
        body: JSON.stringify({ messages: next, propertySlug: scopedSlug, previewSlug, previewToken })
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
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label={t('title')}
        className="concierge-fab fixed bottom-5 end-5 z-[70] flex items-center justify-center w-14 h-14 rounded-full bg-brand text-white shadow-lift"
      >
        {open ? <X size={20} /> : <MessageCircle size={22} />}
      </button>

      <div dir={panelDir} className={`concierge-panel fixed z-[69] bottom-[88px] end-5 w-[min(400px,calc(100vw-40px))] transition-all origin-bottom ${open ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}`}>
        <div className="rounded-2xl border border-line bg-white shadow-lift overflow-hidden flex flex-col h-[520px] max-h-[70vh]">
          <div className="px-5 py-4 border-b border-line">
            <p className="text-sm font-bold">{t('title')}</p>
            <p className="text-[11px] text-brand font-semibold mt-0.5">{t('subtitle')}</p>
          </div>
          <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-surface">
            {messages.map((m, i) => {
              const isAr = AR_RE.test(m.content);
              return (
                <div key={i} dir={isAr ? 'rtl' : 'ltr'} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap rounded-xl ${m.role === 'user' ? 'bg-brand text-white' : 'bg-white border border-line'}`}>
                    {m.content}
                  </div>
                </div>
              );
            })}
            {busy ? <p className="text-xs text-muted">…</p> : null}
          </div>
          <div className="px-3.5 pb-2 pt-1">
            <p className="text-[10px] text-muted">{engine === 'fallback' ? t('scoreNotice') : t('note')}</p>
          </div>
          <form className="p-3 border-t border-line flex gap-2" onSubmit={(e) => { e.preventDefault(); send(); }}>
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder={t('placeholder')} className="input !py-2.5 text-sm" dir={panelDir} />
            <button type="submit" disabled={busy || !input.trim()} aria-label={t('send')} className="shrink-0 w-11 rounded-lg bg-brand text-white disabled:opacity-40 grid place-items-center">
              <SendHorizontal size={16} className={panelDir === 'rtl' ? '-scale-x-100' : ''} />
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
