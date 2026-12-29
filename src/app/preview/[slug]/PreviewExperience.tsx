'use client';

import { useEffect, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Send, Clock, Globe, ShieldCheck } from 'lucide-react';
import type { Property, TrojanDemo } from '@/lib/types';

interface Msg {
  role: 'user' | 'assistant';
  content: string;
}

/** Concierge IA dédié à la démo « Cheval de Troie » — contexte restreint au programme du promoteur. */
export function PreviewConcierge({ property, developerName }: { property: Property; developerName: string }) {
  const t = useTranslations('preview');
  const locale = useLocale();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (messages.length === 0) {
      const greeting =
        locale === 'ar'
          ? `مرحباً! أنا الكونسيرج الخاص بعرض «${developerName}». اسألني عن الأسعار أو خطة الدفع أو العائد المتوقع.`
          : locale === 'en'
            ? `Welcome! I am the dedicated concierge for ${developerName}'s preview. Ask me about pricing, the payment plan or the expected yield.`
            : `Bonjour ! Je suis le concierge dédié de la démo ${developerName}. Interrogez-moi sur les prix, le plan de paiement ou le rendement attendu.`;
      setMessages([{ role: 'assistant', content: greeting }]);
    }
  }, [messages.length, locale, developerName]);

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

    // Le concierge répond à partir de la fiche réelle du programme (aucune invention)
    const ctx = property
      ? `${property.title_fr} — ${property.base_price.toLocaleString('en')} ${property.currency} — ${property.surface_min}-${property.surface_max} m² — rendement ${property.estimated_yield}% — livraison ${property.delivery}`
      : 'programme de démonstration';
    const reply =
      locale === 'ar'
        ? `بخصوص «${ctx}» — هذه نسخة العرض الحالية. سيربط الفريق الحقيقي الكونسيرج بقاعدة بياناتك الكاملة يوم النشر: كل الوحدات، الخطط، الملاحق، حياً.`
        : locale === 'en'
          ? `About: ${ctx} — this is the current preview dataset. On launch day, the real concierge is wired to your full database: every unit, every plan, live.`
          : `Concernant : ${ctx} — c'est le jeu de données de la démo. Le jour du déploiement, le concierge réel est branché sur votre base complète : chaque unité, chaque plan, en direct.`;

    setTimeout(() => {
      setMessages([...next, { role: 'assistant', content: reply }]);
      setBusy(false);
    }, 700);
  }

  return (
    <div className="rounded-[4px] border border-limestone/15 bg-charcoal overflow-hidden">
      <div className="px-5 py-4 bg-charcoal-2 border-b border-limestone/10">
        <p className="text-[13px] font-semibold text-alabaster">{t('concierge_title')}</p>
        <p className="text-[11px] text-slate mt-0.5">{t('concierge_text')}</p>
      </div>
      <div ref={scrollRef} className="h-72 overflow-y-auto px-4 py-4 space-y-3">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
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
        ))}
        {busy ? (
          <div className="flex gap-1.5 px-3">
            {[0, 1, 2].map((d) => (
              <span key={d} className="w-1.5 h-1.5 rounded-full bg-brass animate-pulse" style={{ animationDelay: `${d * 180}ms` }} />
            ))}
          </div>
        ) : null}
      </div>
      <form
        className="p-3 border-t border-limestone/10 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <input value={input} onChange={(e) => setInput(e.target.value)} className="input-dark !py-2.5 text-[13px]" />
        <button type="submit" disabled={busy || !input.trim()} aria-label="Send" className="shrink-0 w-11 rounded-[3px] bg-brass text-obsidian hover:bg-brass-deep transition-colors disabled:opacity-40 flex items-center justify-center">
          <Send size={16} />
        </button>
      </form>
    </div>
  );
}

export function PreviewExperience({ demo, property }: { demo: TrojanDemo; property: Property }) {
  const t = useTranslations('preview');
  const locale = useLocale();
  const dir = locale === 'ar' ? 'rtl' : 'ltr';

  const title = locale === 'ar' ? property.title_ar : locale === 'en' ? property.title_en : property.title_fr;
  const headline = locale === 'ar' ? demo.headline_ar : locale === 'en' ? demo.headline_en : demo.headline_fr;
  const cover = property.gallery.find((g) => g.src)?.src ?? '/media/library/facade-01.jpg';

  return (
    <div dir={dir} className="min-h-screen bg-obsidian text-alabaster">
      {/* Ruban de contexte promoteur */}
      <div className="sticky top-0 z-50 bg-charcoal-2/95 backdrop-blur border-b border-limestone/10">
        <div className="max-w-editorial mx-auto px-5 md:px-8 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-2 h-2 rounded-full shrink-0" style={{ background: demo.accent_color }} />
            <p className="text-[12px] text-alabaster/85 truncate">
              {t('ribbon')} <strong className="font-semibold">{demo.developer_name}</strong>
            </p>
          </div>
          <p className="text-[10px] uppercase tracking-[0.2em] text-slate shrink-0">Tivela Studio IA</p>
        </div>
      </div>

      {/* Hero */}
      <header className="relative h-[86vh] min-h-[560px] flex items-end overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={cover} alt={title} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-obsidian/60 via-obsidian/35 to-obsidian" />
        <div className="absolute inset-x-0 top-0 h-[70%]" style={{ background: `linear-gradient(to bottom, ${demo.accent_color}14, transparent)` }} />
        <div className="relative max-w-editorial mx-auto px-5 md:px-8 pb-14 w-full">
          <p className="text-[11px] uppercase tracking-luxe mb-4" style={{ color: demo.accent_color }}>
            {demo.project_name}
          </p>
          <h1 className="font-display text-4xl md:text-6xl font-medium max-w-3xl leading-[1.05]">{headline}</h1>
          <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-2 text-[13px] text-alabaster/75">
            <span className="flex items-center gap-2"><Clock size={14} style={{ color: demo.accent_color }} /> {t('spec_days')}</span>
            <span className="flex items-center gap-2"><Globe size={14} style={{ color: demo.accent_color }} /> {t('spec_langs')}</span>
            <span className="flex items-center gap-2"><ShieldCheck size={14} style={{ color: demo.accent_color }} /> {t('spec_uptime')}</span>
          </div>
        </div>
      </header>

      {/* Corps */}
      <main className="max-w-editorial mx-auto px-5 md:px-8 py-14 md:py-20 grid gap-12 lg:grid-cols-[1.15fr_1fr] items-start">
        <div className="space-y-10">
          <section>
            <p className="eyebrow text-brass mb-4">{t('intro')}</p>
            <div className="grid gap-3.5">
              {property.gallery.filter((g) => g.src).slice(0, 3).map((g) => (
                <div key={g.src} className="relative overflow-hidden rounded-[3px] aspect-[16/9] border border-limestone/12">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={g.src as string}
                    alt={locale === 'ar' ? g.alt_ar : locale === 'en' ? g.alt_en : g.alt_fr}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-[4px] border border-limestone/12 bg-charcoal p-6 md:p-8">
            <p className="font-display text-2xl mb-5">{t('simulator_title')}</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label: 'Prix', value: `${(property.base_price / 1_000_000).toFixed(1)}M ${property.currency}` },
                { label: 'Surfaces', value: `${property.surface_min}–${property.surface_max} m²` },
                { label: 'Livraison', value: property.delivery },
                { label: 'Rendement', value: `${property.estimated_yield}%` }
              ].map((s) => (
                <div key={s.label} className="rounded-[3px] bg-obsidian/60 border border-limestone/10 p-4">
                  <p className="text-[9.5px] uppercase tracking-[0.16em] text-slate mb-1.5">{s.label}</p>
                  <p className="text-[15px] font-semibold tabular-nums" style={{ color: demo.accent_color }}>{s.value}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="space-y-8 lg:sticky lg:top-24">
          <PreviewConcierge property={property} developerName={demo.developer_name} />

          <div className="rounded-[4px] overflow-hidden relative">
            <div className="absolute inset-x-0 top-0 h-1" style={{ background: demo.accent_color }} />
            <div className="bg-charcoal p-6 md:p-7 text-center">
              <p className="font-display text-2xl leading-snug">{t('cta_title')}</p>
              <a
                href={`mailto:studio@tivela.ma?subject=${encodeURIComponent(`[Studio] ${demo.project_name} — ${demo.developer_name}`)}`}
                className="btn-primary mt-5 w-full !justify-center"
              >
                {t('cta_button')}
              </a>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
