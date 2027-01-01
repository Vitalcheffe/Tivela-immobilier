'use client';

import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { useLocale } from 'next-intl';
import { usePathname } from 'next/navigation';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import { SendHorizontal, X } from 'lucide-react';
import { asAdvisorLocale, uiCopy } from './copy';
import { MarkdownText } from '@/features/assistant/markdown';
import { assistantUICopy } from '@/features/assistant/ui/copy';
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
import type { AssistantAction, TivelaUIMessage } from '@/features/assistant/actions';
import type { AssistantLocale } from '@/features/assistant/language';
import type { NormalizedBuyerQuiz } from '@/features/assistant/quiz';
import { parseAdvisorPath } from '@/features/assistant/page-context';
import { readVisitorIntent } from '@/lib/visitor-intent';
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
  VisaCard
} from '@/features/assistant/ui/grounded-cards';

/* ------------------------------------------------------------------ */
/* L'assistant Tivela — interface générée.                             */
/* useChat + protocole UIMessage : le texte arrive au fil de l'eau et  */
/* chaque outil devient une carte interactive dans la conversation.    */
/* ------------------------------------------------------------------ */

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
  if (part.state === 'input-streaming') return null;
  if (part.state === 'input-available') {
    return (
      <div className="rounded-2xl border border-[#E7E1D8] bg-white p-3.5" aria-busy="true">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 animate-pulse rounded-full bg-[#111111]" />
          <p className="text-xs text-[#6B6B6B]">{copy.searching}</p>
        </div>
      </div>
    );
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
    default:
      return null;
  }
}

export function TivelaAdvisor({ initialOpen = false }: { initialOpen?: boolean }) {
  const locale = asAdvisorLocale(useLocale());
  const copy = uiCopy(locale);
  const pathname = usePathname();
  const inWorkspace = pathname.includes('/workspace');
  const hidden = pathname.startsWith('/admin');
  const dir = locale === 'ar' ? 'rtl' : 'ltr';
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(initialOpen);

  // Copilote : dans un workspace, le chat emmène le rôle et le token de
  // session — le serveur injecte le contexte réel du compte.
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

  useEffect(() => {
    if (messages.length === 0) {
      setMessages([{ id: 'greeting', role: 'assistant', parts: [{ type: 'text', text: copy.greeting }] }]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, busy]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  useEffect(() => {
    const openDrawer = () => setOpen(true);
    window.addEventListener('tivela:open-concierge', openDrawer);
    return () => window.removeEventListener('tivela:open-concierge', openDrawer);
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

  const errorNote = useMemo(() => (error ? copy.error : null), [error, copy.error]);

  if (hidden) return null;

  return (
    <div dir={dir}>
      <ConciergeFab
        title={inWorkspace ? (locale === 'ar' ? 'المساعد' : locale === 'en' ? 'Copilot' : 'Copilote') : copy.pill}
        onOpen={() => setOpen(true)}
      />
      <ConciergeDrawer
        dir={dir}
        copy={copy}
        messages={messages}
        busy={busy}
        errorNote={errorNote}
        locale={locale}
        scrollRef={scrollRef}
        inputRef={inputRef}
        onSubmit={onSubmit}
        onAction={onAction}
        onChip={(chip) => sendMessage({ text: chip })}
        open={open}
        setOpen={setOpen}
      />
    </div>
  );
}

function ConciergeFab({ title, onOpen }: { title: string; onOpen: () => void }) {
  return (
    <button
      type="button"
      data-concierge-open
      onClick={onOpen}
      aria-label={title}
      className="concierge-fab fixed z-[72] end-3 inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full border border-[#E5E1D8] bg-[#111111] px-3 py-2.5 text-[12px] font-semibold tracking-[0.08em] text-[#FAF9F6] shadow-[0_18px_40px_-24px_rgba(17,17,17,0.45)] md:end-5 md:px-4"
    >
      <span className="h-1.5 w-1.5 rounded-full bg-[#FAF9F6]" aria-hidden />
      <span className="hidden md:inline">{title}</span>
    </button>
  );
}

function ConciergeDrawer({
  dir,
  copy,
  messages,
  busy,
  errorNote,
  locale,
  scrollRef,
  inputRef,
  onSubmit,
  onAction,
  onChip,
  open,
  setOpen
}: {
  dir: string;
  copy: ReturnType<typeof uiCopy>;
  messages: TivelaUIMessage[];
  busy: boolean;
  errorNote: string | null;
  locale: 'fr' | 'en' | 'ar';
  scrollRef: React.RefObject<HTMLDivElement | null>;
  inputRef: React.RefObject<HTMLInputElement | null>;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onAction: CardActionSender;
  onChip: (chip: string) => void;
  open: boolean;
  setOpen: (open: boolean) => void;
}) {
  return (
    <div
      className={`fixed inset-0 z-[73] transition-opacity ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
      aria-hidden={!open}
    >
      <button
        type="button"
        className="absolute inset-0 bg-black/35"
        aria-label={copy.close}
        onClick={() => setOpen(false)}
        tabIndex={open ? 0 : -1}
      />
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
        <header className="flex items-start justify-between gap-4 border-b border-[#E5E1D8] bg-[#FAF9F6] px-5 py-5">
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#736E66]">{copy.subtitle}</p>
            <h2 className="mt-1 font-display text-2xl tracking-tight">{copy.title}</h2>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label={copy.close}
            className="grid h-11 w-11 place-items-center rounded-full border border-[#E5E1D8]"
          >
            <X size={16} />
          </button>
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

          {busy ? (
            <p className="text-xs text-[#6B6B6B]" aria-live="polite">…</p>
          ) : null}
          {errorNote ? <p className="text-xs text-[#9C3D2E]">{errorNote}</p> : null}
        </div>

        {messages.length <= 1 && !busy ? (
          <div className="border-t border-[#E5E1D8] bg-[#FAF9F6] px-4 py-3">
            <div className="flex flex-wrap gap-2">
              {copy.chips.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => onChip(chip)}
                  className="min-h-11 rounded-full border border-[#E5E1D8] bg-white px-3 text-left text-[12px] font-semibold leading-snug text-[#2A2A2A] hover:border-[#111111]"
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        <form
          onSubmit={onSubmit}
          className="border-t border-[#E5E1D8] bg-white p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
        >
          <div className="flex gap-2">
            <input ref={inputRef} placeholder={copy.placeholder} className="input !py-2.5 text-base" aria-label={copy.placeholder} />
            <button
              type="submit"
              aria-label={copy.send}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-[#111111] text-white"
            >
              <SendHorizontal size={16} className={dir === 'rtl' ? '-scale-x-100' : ''} />
            </button>
          </div>
        </form>
      </aside>
    </div>
  );
}
