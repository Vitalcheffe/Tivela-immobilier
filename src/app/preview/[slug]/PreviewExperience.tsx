'use client';

import { useEffect, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Send } from 'lucide-react';
import { Simulator } from '@/components/property/Simulator';
import type { Property, TrojanDemo } from '@/lib/types';

interface Msg {
  role: 'user' | 'assistant';
  content: string;
}

function PreviewConcierge({
  property,
  demo,
  token
}: {
  property: Property;
  demo: TrojanDemo;
  token: string;
}) {
  const t = useTranslations('preview');
  const locale = useLocale();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [engine, setEngine] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (messages.length === 0) {
      const greeting =
        locale === 'ar'
          ? `مرحباً! أنا الكونسيرج الخاص بعرض «${demo.developer_name}».`
          : locale === 'en'
            ? `Welcome! I am the dedicated concierge for ${demo.developer_name}'s preview.`
            : `Bonjour ! Je suis le concierge dédié de la démo ${demo.developer_name}.`;
      setMessages([{ role: 'assistant', content: greeting }]);
    }
  }, [messages.length, locale, demo.developer_name]);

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
        body: JSON.stringify({
          messages: next,
          previewSlug: demo.slug,
          previewToken: token,
          propertySlug: property.slug
        })
      });
      const data = await res.json();
      if (data?.reply) {
        setEngine(data.engine ?? null);
        setMessages([...next, { role: 'assistant', content: data.reply }]);
      } else {
        setMessages([...next, { role: 'assistant', content: t('concierge_error') }]);
      }
    } catch {
      setMessages([...next, { role: 'assistant', content: t('concierge_error') }]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card overflow-hidden">
      <div className="px-5 py-4 border-b border-line bg-surface">
        <p className="text-sm font-bold">{t('concierge_title')}</p>
        <p className="text-xs text-muted mt-0.5">{t('concierge_text')}</p>
        {engine ? <p className="text-[10px] text-brand mt-1">{engine === 'llm' ? t('engine_llm') : t('engine_fallback')}</p> : null}
      </div>
      <div ref={scrollRef} className="h-72 overflow-y-auto px-4 py-4 space-y-3">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] px-3.5 py-2.5 text-sm rounded-xl whitespace-pre-wrap ${m.role === 'user' ? 'bg-brand text-white' : 'bg-surface border border-line'}`}>
              {m.content}
            </div>
          </div>
        ))}
        {busy ? <p className="text-xs text-muted">…</p> : null}
      </div>
      <form className="p-3 border-t border-line flex gap-2" onSubmit={(e) => { e.preventDefault(); send(); }}>
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder={t('concierge_placeholder')} className="input !py-2.5 text-sm" />
        <button type="submit" disabled={busy || !input.trim()} className="w-11 rounded-lg bg-brand text-white grid place-items-center disabled:opacity-40" aria-label="Send">
          <Send size={16} />
        </button>
      </form>
    </div>
  );
}

export function PreviewExperience({ demo, property, token }: { demo: TrojanDemo; property: Property; token: string }) {
  const t = useTranslations('preview');
  const locale = useLocale();
  const title = locale === 'ar' ? property.title_ar : locale === 'en' ? property.title_en : property.title_fr;
  const headline = locale === 'ar' ? demo.headline_ar : locale === 'en' ? demo.headline_en : demo.headline_fr;
  const cover = property.gallery.find((g) => g.src)?.src ?? '/media/editorial/villa-pool-white.jpg';

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <div className="sticky top-0 z-50 bg-white border-b border-line">
        <div className="max-w-site mx-auto px-4 h-14 flex items-center justify-between gap-4">
          <p className="text-sm truncate">{t('ribbon')} <strong>{demo.developer_name}</strong></p>
          <p className="text-xs font-semibold text-brand">Tivela Studio IA</p>
        </div>
      </div>

      <header className="relative h-[56vh] min-h-[360px] flex items-end overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={cover} alt={title} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/75 to-ink/20" />
        <div className="relative max-w-site mx-auto px-4 pb-10 w-full text-white">
          <p className="text-sm font-semibold" style={{ color: demo.accent_color }}>{demo.project_name}</p>
          <h1 className="font-display text-3xl md:text-5xl font-bold mt-2 max-w-3xl">{headline}</h1>
        </div>
      </header>

      <main className="max-w-site mx-auto px-4 py-12 grid gap-10 lg:grid-cols-[1.15fr_1fr] items-start">
        <div className="space-y-8">
          <p className="text-muted">{t('intro')}</p>
          <div className="grid gap-3">
            {property.gallery.filter((g) => g.src).slice(0, 3).map((g) => (
              <div key={g.src} className="relative overflow-hidden rounded-xl aspect-[16/9] border border-line">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={g.src as string} alt={locale === 'ar' ? g.alt_ar : locale === 'en' ? g.alt_en : g.alt_fr} className="h-full w-full object-cover" />
              </div>
            ))}
          </div>
          <Simulator property={property} />
        </div>
        <div className="space-y-6 lg:sticky lg:top-20">
          <PreviewConcierge property={property} demo={demo} token={token} />
          <div className="card p-6 text-center">
            <p className="font-bold text-xl">{t('cta_title')}</p>
            <a href={`mailto:studio@tivela.ma?subject=${encodeURIComponent(`[Studio] ${demo.project_name}`)}`} className="btn-primary mt-4 w-full">
              {t('cta_button')}
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}
