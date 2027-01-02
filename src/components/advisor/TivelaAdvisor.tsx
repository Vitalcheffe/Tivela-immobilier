'use client';

import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { useLocale } from 'next-intl';
import { usePathname } from 'next/navigation';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import { Mic, SendHorizontal, Volume2, X } from 'lucide-react';
import { asAdvisorLocale, uiCopy } from './copy';
import { AdvisorMark, type AdvisorPresence } from './AdvisorMark';
import { MarkdownText } from '@/features/assistant/markdown';
import { assistantUICopy } from '@/features/assistant/ui/copy';
import { ModuleSkeleton } from '@/features/assistant/ui/ModuleSkeleton';
import {
  CompareCard,
  EstimateCard,
  GuideCard,
  ListingsCard,
  MarketPricesCard,
  ProgrammesCard
} from '@/features/assistant/ui/cards';
import {
  ContactCard,
  EligibilityCard,
  FinancingCard,
  QuizCard,
  VisitSlotsCard,
  type CardActionSender
} from '@/features/assistant/ui/interactive';
import {
  BudgetSqmCard,
  CatalogueStatusCard,
  ChecklistCard,
  FeeScheduleCard,
  FxCard,
  GuidesCard,
  HandoffCard,
  JourneyCard,
  LotsCard,
  MapSnippetCard,
  MarketCompareCard,
  ScoreCard,
  VisaCard,
  YieldCard
} from '@/features/assistant/ui/grounded-cards';
import type { AssistantAction, TivelaUIMessage } from '@/features/assistant/actions';
import type { AssistantLocale } from '@/features/assistant/language';
import type { NormalizedBuyerQuiz } from '@/features/assistant/quiz';
import { parseAdvisorPath } from '@/features/assistant/page-context';
import { readVisitorIntent, type VisitorIntent } from '@/lib/visitor-intent';
import { starterChips } from '@/features/assistant/starters';
import { readAdvisorMemory, writeAdvisorMemory } from '@/features/assistant/memory';
import './advisor.css';

interface SpeechRecognitionLike {
  lang: string;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript?: string }>> }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
}

function ToolPart({
  part,
  locale,
  onAction
}: {
  part: { type: string; state?: string; output?: unknown; input?: unknown; errorText?: string };
  locale: AssistantLocale;
  onAction: CardActionSender;
}) {
  const copy = assistantUICopy(locale);
  if (part.state === 'input-streaming' || part.state === 'input-available') {
    return <ModuleSkeleton label={copy.searching} />;
  }
  if (part.state === 'output-error') {
    return (
      <div className="rounded-2xl border border-[#E7E1D8] bg-white p-3.5">
        <p className="text-xs text-[#9C3D2E]">{copy.toolFailed}</p>
      </div>
    );
  }

  const output = part.output as Record<string, unknown> | undefined;
  switch (part.type) {
    case 'tool-searchListings':
      return <ListingsCard output={output as never} locale={locale} />;
    case 'tool-searchProgrammes':
      return <ProgrammesCard output={output as never} locale={locale} />;
    case 'tool-getMarketPrices':
      return <MarketPricesCard output={output as never} locale={locale} />;
    case 'tool-simulatePurchase':
      return <FinancingCard output={output as never} locale={locale} />;
    case 'tool-checkEligibility':
      return <EligibilityCard output={output as never} locale={locale} />;
    case 'tool-listVisitSlots': {
      const input = part.input as { listingSlug?: string } | undefined;
      return <VisitSlotsCard output={output as never} locale={locale} listingSlug={input?.listingSlug} onAction={onAction} />;
    }
    case 'tool-startBuyerQuiz': {
      const quiz = (output as { ok: boolean; quiz?: NormalizedBuyerQuiz } | undefined) ?? { ok: false };
      if (!quiz.ok || !quiz.quiz) return null;
      return <QuizCard quiz={quiz.quiz} locale={locale} onAction={onAction} />;
    }
    case 'tool-collectContact':
      return <ContactCard locale={locale} onAction={onAction} />;
    case 'tool-guideUser':
      return <GuideCard output={output as never} locale={locale} />;
    case 'tool-estimateProperty':
      return <EstimateCard output={output as never} locale={locale} />;
    case 'tool-compareListings':
      return <CompareCard output={output as never} locale={locale} />;
    case 'tool-getFeeSchedule':
      return <FeeScheduleCard output={output as never} locale={locale} />;
    case 'tool-getFxRates':
      return <FxCard output={output as never} locale={locale} />;
    case 'tool-budgetToSqm':
      return <BudgetSqmCard output={output as never} locale={locale} />;
    case 'tool-getProgrammeLots':
      return <LotsCard output={output as never} locale={locale} />;
    case 'tool-getGoldenVisaRules':
      return <VisaCard output={output as never} locale={locale} />;
    case 'tool-getDiasporaJourney':
      return <JourneyCard output={output as never} locale={locale} />;
    case 'tool-getPublishedGuides':
      return <GuidesCard output={output as never} locale={locale} />;
    case 'tool-getZoneMap':
      return <MapSnippetCard output={output as never} locale={locale} />;
    case 'tool-compareMarkets':
      return <MarketCompareCard output={output as never} locale={locale} />;
    case 'tool-remoteBuyingChecklist':
      return <ChecklistCard output={output as never} locale={locale} />;
    case 'tool-scoreBuyer':
      return <ScoreCard output={output as never} locale={locale} />;
    case 'tool-offerHandoff':
      return <HandoffCard output={output as never} locale={locale} />;
    case 'tool-catalogueStatus':
      return <CatalogueStatusCard output={output as never} locale={locale} />;
    case 'tool-getZoneYield':
      return <YieldCard output={output as never} locale={locale} />;
    default:
      return null;
  }
}

export function TivelaAdvisor({
  initialOpen = false,
  variant = 'dock'
}: {
  initialOpen?: boolean;
  variant?: 'dock' | 'page';
}) {
  const locale = asAdvisorLocale(useLocale());
  const copy = uiCopy(locale);
  const pathname = usePathname();
  const inWorkspace = pathname.includes('/workspace');
  const hidden = pathname.startsWith('/admin');
  const dir = locale === 'ar' ? 'rtl' : 'ltr';
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(initialOpen || variant === 'page');
  const [speaking, setSpeaking] = useState(false);
  const [listening, setListening] = useState(false);
  const dragStart = useRef<number | null>(null);

  const workspaceRole = inWorkspace ? pathname.split('/')[3] : undefined;
  const roleMap: Record<string, string> = {
    acheteur: 'buyer',
    proprietaire: 'seller',
    agent: 'agent',
    agence: 'agency_owner',
    promoteur: 'developer'
  };

  const { messages, sendMessage, status, error, setMessages } = useChat<TivelaUIMessage>({
    transport: new DefaultChatTransport({
      api: '/api/assistant',
      headers: async (): Promise<Record<string, string>> => {
        if (!inWorkspace) return {};
        const { getWorkspaceAccessToken } = await import('@/lib/workspace-api');
        const token = await getWorkspaceAccessToken();
        return token ? { Authorization: `Bearer ${token}` } : {};
      },
      body: () => ({
        locale,
        page: parseAdvisorPath(pathname),
        intent: readVisitorIntent(),
        ...(inWorkspace && workspaceRole && roleMap[workspaceRole] ? { workspaceRole: roleMap[workspaceRole] } : {})
      })
    }),
    onError: () => undefined
  });

  const busy = status === 'submitted' || status === 'streaming';
  const presence: AdvisorPresence = speaking ? 'speaking' : status === 'streaming' ? 'streaming' : busy ? 'thinking' : 'idle';
  // Le budget mémorisé (localStorage) n'est lu qu'après le montage : le HTML serveur et le
  // premier rendu client restent identiques (sinon React signale une erreur d'hydratation).
  const [intent, setIntent] = useState<VisitorIntent | null>(null);
  useEffect(() => setIntent(readVisitorIntent()), []);
  const chips = useMemo(() => starterChips(locale, parseAdvisorPath(pathname), intent), [locale, pathname, intent]);

  useEffect(() => {
    const memory = readAdvisorMemory();
    if (memory?.messages.length) {
      setMessages(memory.messages);
      return;
    }
    if (messages.length === 0) {
      setMessages([{ id: 'greeting', role: 'assistant', parts: [{ type: 'text', text: copy.greeting }] }]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (messages.length > 1) writeAdvisorMemory(locale, messages);
  }, [locale, messages]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, busy]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && variant !== 'page') setOpen(false);
      if (event.key !== 'Tab' || !panelRef.current) return;
      const nodes = [...panelRef.current.querySelectorAll<HTMLElement>('button, [href], input, textarea, select')].filter(
        (node) => !node.hasAttribute('disabled')
      );
      if (nodes.length === 0) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    inputRef.current?.focus({ preventScroll: true });
    return () => window.removeEventListener('keydown', onKey);
  }, [open, variant]);

  useEffect(() => {
    const openDrawer = () => setOpen(true);
    window.addEventListener('tivela:open-concierge', openDrawer);
    return () => window.removeEventListener('tivela:open-concierge', openDrawer);
  }, []);

  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    const sync = () => {
      document.documentElement.style.setProperty('--advisor-kb', `${Math.max(0, window.innerHeight - viewport.height)}px`);
    };
    viewport.addEventListener('resize', sync);
    return () => viewport.removeEventListener('resize', sync);
  }, []);

  const onAction: CardActionSender = (action: AssistantAction, summaryText: string) => {
    sendMessage({
      parts: [
        { type: 'text', text: summaryText },
        { type: 'data-action', data: action }
      ]
    } as never);
  };

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = inputRef.current;
    if (!input || busy) return;
    const text = input.value.trim();
    if (!text) return;
    input.value = '';
    sendMessage({ text });
    requestAnimationFrame(() => input?.focus());
  }

  function listen() {
    const Speech = (window as Window & { SpeechRecognition?: new () => SpeechRecognitionLike; webkitSpeechRecognition?: new () => SpeechRecognitionLike }).SpeechRecognition
      || (window as Window & { webkitSpeechRecognition?: new () => SpeechRecognitionLike }).webkitSpeechRecognition;
    if (!Speech) return;
    const recognition = new Speech();
    recognition.lang = locale === 'ar' ? 'ar-MA' : locale === 'en' ? 'en-GB' : 'fr-FR';
    recognition.onresult = (event) => {
      const text = event.results[0]?.[0]?.transcript?.trim();
      if (text) sendMessage({ text });
    };
    recognition.onend = () => setListening(false);
    setListening(true);
    recognition.start();
  }

  function speakLast() {
    const last = [...messages].reverse().find((message) => message.role === 'assistant');
    const text = (last?.parts ?? [])
      .filter((part): part is { type: 'text'; text: string } => part.type === 'text')
      .map((part) => part.text)
      .join(' ');
    if (!text || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = locale === 'ar' ? 'ar-MA' : locale === 'en' ? 'en-GB' : 'fr-FR';
    utterance.onend = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }

  const errorNote = useMemo(() => (error ? copy.error : null), [error, copy.error]);
  if (hidden) return null;

  const shell = (
    <AdvisorSurface
      dir={dir}
      copy={copy}
      messages={messages}
      busy={busy}
      errorNote={errorNote}
      locale={locale}
      scrollRef={scrollRef}
      inputRef={inputRef}
      panelRef={panelRef}
      onSubmit={onSubmit}
      onAction={onAction}
      onChip={(chip) => sendMessage({ text: chip })}
      chips={chips}
      open={open}
      setOpen={setOpen}
      variant={variant}
      presence={presence}
      listening={listening}
      onListen={listen}
      onSpeak={speakLast}
      dragStart={dragStart}
    />
  );

  if (variant === 'page') {
    return <div dir={dir} className="h-[calc(100dvh-4.75rem-4.25rem)] overflow-hidden bg-[#FAF9F6] md:h-[calc(100dvh-7rem)]">{shell}</div>;
  }

  return (
    <div dir={dir}>
      {!open ? (
        <button
          type="button"
          data-concierge-open
          onClick={() => setOpen(true)}
          aria-label={copy.pill}
          className="concierge-fab fixed z-[72] end-3 inline-flex min-h-12 items-center gap-2 rounded-full border border-[#E5E1D8] bg-[#111111] px-3 py-2 text-[12px] font-semibold tracking-[0.08em] text-[#FAF9F6] md:end-5"
        >
          <AdvisorMark size={22} tone="ivory" />
          <span className="hidden md:inline">{copy.pill}</span>
        </button>
      ) : null}
      {shell}
    </div>
  );
}

function AdvisorSurface({
  dir,
  copy,
  messages,
  busy,
  errorNote,
  locale,
  scrollRef,
  inputRef,
  panelRef,
  onSubmit,
  onAction,
  onChip,
  chips,
  open,
  setOpen,
  variant,
  presence,
  listening,
  onListen,
  onSpeak,
  dragStart
}: {
  dir: string;
  copy: ReturnType<typeof uiCopy>;
  messages: TivelaUIMessage[];
  busy: boolean;
  errorNote: string | null;
  locale: 'fr' | 'en' | 'ar';
  scrollRef: React.RefObject<HTMLDivElement | null>;
  inputRef: React.RefObject<HTMLInputElement | null>;
  panelRef: React.RefObject<HTMLElement | null>;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onAction: CardActionSender;
  onChip: (chip: string) => void;
  chips: string[];
  open: boolean;
  setOpen: (open: boolean) => void;
  variant: 'dock' | 'page';
  presence: AdvisorPresence;
  listening: boolean;
  onListen: () => void;
  onSpeak: () => void;
  dragStart: React.MutableRefObject<number | null>;
}) {
  const page = variant === 'page';
  return (
    <div
      className={
        page
          ? 'relative mx-auto flex h-full w-full max-w-3xl flex-col'
          : `fixed inset-0 z-[73] transition-opacity ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`
      }
      aria-hidden={!page && !open}
    >
      {!page ? (
        <button type="button" className="absolute inset-0 hidden bg-black/25 md:block" aria-label={copy.close} onClick={() => setOpen(false)} />
      ) : null}
      <aside
        ref={panelRef}
        id="tivela-advisor-drawer"
        role="dialog"
        aria-modal={page ? undefined : true}
        aria-hidden={!page && !open}
        aria-label={copy.title}
        className={
          page
            ? 'flex h-full flex-col bg-[#FAF9F6] text-[#111111]'
            : `absolute inset-x-0 bottom-0 top-0 flex flex-col bg-[#FAF9F6] text-[#111111] md:inset-y-0 md:end-0 md:start-auto md:w-full md:max-w-[460px] md:border-s md:border-[#E7E3DC] ${
                open ? 'translate-y-0 md:translate-x-0' : 'translate-y-full md:translate-y-0 md:ltr:translate-x-full md:rtl:-translate-x-full'
              }`
        }
        style={{ paddingBottom: 'var(--advisor-kb, 0px)' }}
        onPointerDown={(event) => {
          if (page || window.innerWidth >= 768) return;
          dragStart.current = event.clientY;
        }}
        onPointerUp={(event) => {
          if (dragStart.current == null) return;
          if (event.clientY - dragStart.current > 90) setOpen(false);
          dragStart.current = null;
        }}
      >
        <header className="flex items-start justify-between gap-4 border-b border-[#E5E1D8] px-5 py-4 pt-[max(1rem,env(safe-area-inset-top))]">
          <div className="flex items-center gap-3">
            <AdvisorMark state={presence} size={36} />
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#736E66]">{copy.subtitle}</p>
              <h2 className="mt-1 font-display text-2xl tracking-tight">{copy.title}</h2>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button type="button" onClick={onSpeak} aria-label={locale === 'en' ? 'Read aloud' : locale === 'ar' ? 'قراءة' : 'Lire'} className="grid h-11 w-11 place-items-center rounded-full border border-[#E5E1D8]">
              <Volume2 size={16} />
            </button>
            {!page ? (
              <button type="button" onClick={() => setOpen(false)} aria-label={copy.close} className="grid h-11 w-11 place-items-center rounded-full border border-[#E5E1D8]">
                <X size={16} />
              </button>
            ) : null}
          </div>
        </header>

        <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4" role="log" aria-live="polite">
          {messages.map((message) => (
            <div key={message.id} className={`flex flex-col gap-2 ${message.role === 'user' ? 'items-end' : 'items-start'}`}>
              {(message.parts ?? []).map((part, index) => {
                if (part.type === 'text' && (part as { text?: string }).text) {
                  return (
                    <div
                      key={`${message.id}-t${index}`}
                      className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                        message.role === 'user' ? 'bg-[#111111] text-[#FAF9F6]' : 'border border-[#E5E1D8] bg-white'
                      }`}
                    >
                      <MarkdownText text={(part as { text: string }).text} />
                      {busy && message.role === 'assistant' && index === (message.parts?.length ?? 1) - 1 ? <span className="advisor-stream-caret" /> : null}
                    </div>
                  );
                }
                if (String(part.type).startsWith('tool-')) {
                  return (
                    <div key={`${message.id}-p${index}`} className="w-full">
                      <ToolPart part={part as never} locale={locale} onAction={onAction} />
                    </div>
                  );
                }
                return null;
              })}
            </div>
          ))}
          {errorNote ? <p className="text-xs text-[#9C3D2E]">{errorNote}</p> : null}
        </div>

        {messages.length <= 1 && !busy ? (
          <div className="border-t border-[#E5E1D8] px-4 py-3">
            <div className="flex flex-wrap gap-2">
              {chips.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => onChip(chip)}
                  className="min-h-11 rounded-full border border-[#E5E1D8] bg-white px-3 text-start text-[12px] font-semibold leading-snug text-[#2A2A2A]"
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        <form onSubmit={onSubmit} className="border-t border-[#E5E1D8] bg-white p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onListen}
              aria-pressed={listening}
              aria-label={locale === 'en' ? 'Push to talk' : locale === 'ar' ? 'اضغط للتحدث' : 'Appuyer pour parler'}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-[#E7E3DC]"
            >
              <Mic size={16} />
            </button>
            <input ref={inputRef} placeholder={copy.placeholder} className="input !py-2.5 text-base" aria-label={copy.placeholder} />
            <button type="submit" aria-label={copy.send} className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-[#111111] text-white">
              <SendHorizontal size={16} className={dir === 'rtl' ? '-scale-x-100' : ''} />
            </button>
          </div>
        </form>
      </aside>
    </div>
  );
}
