'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import { MixedHeading } from '@/components/ui/MixedHeading';
import { WorkspaceAppChrome } from '@/components/layout/WorkspaceAppChrome';
import { buyerCopy } from './copy';
import { BuyerZoneDesk } from './BuyerZoneDesk';
import { SavedSearchDesk } from '@/components/supply/SavedSearchDesk';
import { OnboardingChecklist } from '@/components/dashboards/shared/OnboardingChecklist';
import { DiasporaChecklist } from '@/components/diaspora/DiasporaChecklist';
import { ActivationWizard } from './ActivationWizard';
import { authedFetch } from '@/lib/workspace-api';
import { convertAmount } from '@/components/simulator/calc';
import type { ZoneMedian } from '@/lib/data';
import {
  DEFAULT_CRITERIA,
  HUBS,
  acquisitionFor,
  financingFor,
  formatBuyerMoney,
  formatBuyerPct,
  goldenVisaFor,
  hubLabel,
  listingMatches,
  loc,
  yieldFor,
  type BuyerCriteria,
  type BuyerCurrency,
  type BuyerHub,
  type BuyerIntent,
  type BuyerListing,
  type BuyerTypology,
  type VisitMode
} from './model';

const CURRENCIES: BuyerCurrency[] = ['MAD', 'AED', 'EUR'];
const INTENTS: BuyerIntent[] = ['residence', 'yield', 'golden-visa'];
const TYPOLOGIES: Array<BuyerTypology | 'all'> = ['all', 'villa', 'apartment', 'penthouse', 'riad'];
const SHORTLIST_KEY = 'tivela-buyer-shortlist';

export function BuyerWorkspace({
  locale,
  listings,
  zones = [],
  variant = 'full'
}: {
  locale: string;
  listings: BuyerListing[];
  zones?: ZoneMedian[];
  variant?: 'full' | 'preview';
}) {
  const copy = buyerCopy(locale);
  const preview = variant === 'preview';
  const empty = listings.length === 0;
  const [step, setStep] = useState(0);
  const [criteria, setCriteria] = useState<BuyerCriteria>(DEFAULT_CRITERIA);
  const [shortlist, setShortlist] = useState<string[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [currency, setCurrency] = useState<BuyerCurrency>('MAD');
  const [downPct, setDownPct] = useState(30);
  const [visitMode, setVisitMode] = useState<VisitMode>('in-person');
  const [visitName, setVisitName] = useState('');
  const [visitPhone, setVisitPhone] = useState('');
  const [visitWhen, setVisitWhen] = useState('');
  const [visitMsg, setVisitMsg] = useState<string | null>(null);
  const [alertMsg, setAlertMsg] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(SHORTLIST_KEY);
      if (!raw) return;
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        setShortlist(parsed.filter((value): value is string => typeof value === 'string'));
      }
    } catch {
      /* stockage indisponible : la shortlist repart vide */
    }
  }, []);

  // Critères du wizard d'activation : l'espace s'ouvre déjà réglé sur
  // les réponses (ville, projet, budget) données en plein écran.
  useEffect(() => {
    const apply = (parsed: Partial<BuyerCriteria>) => {
      setCriteria((prev) => ({
        ...prev,
        intent: parsed.intent ?? prev.intent,
        hubs: Array.isArray(parsed.hubs) && parsed.hubs.length > 0 ? parsed.hubs : prev.hubs,
        budgetMax: typeof parsed.budgetMax === 'number' && parsed.budgetMax > 0 ? parsed.budgetMax : prev.budgetMax,
        budgetCurrency: parsed.budgetCurrency ?? prev.budgetCurrency,
        typology: parsed.typology ?? prev.typology
      }));
    };
    try {
      const raw = window.localStorage.getItem('tivela-buyer-criteria');
      if (raw) apply(JSON.parse(raw) as Partial<BuyerCriteria>);
    } catch {
      /* stockage indisponible : critères par défaut */
    }
    // Le wizard tourne au-dessus de l'espace : ses réponses s'appliquent
    // immédiatement, sans attendre un rechargement.
    const onCriteria = (event: Event) => {
      const detail = (event as CustomEvent<Partial<BuyerCriteria>>).detail;
      if (detail) apply(detail);
    };
    window.addEventListener('tivela:buyer-criteria', onCriteria);
    return () => window.removeEventListener('tivela:buyer-criteria', onCriteria);
  }, []);

  const matches = useMemo(() => listings.filter((listing) => listingMatches(listing, criteria)), [listings, criteria]);
  const shortlisted = useMemo(() => listings.filter((listing) => shortlist.includes(listing.id)), [listings, shortlist]);
  const selected = listings.find((listing) => listing.id === selectedId) ?? shortlisted[0] ?? matches[0] ?? null;
  const finance = selected ? financingFor(selected, downPct, currency) : null;
  const compareRows = shortlisted.length > 0 ? shortlisted : matches.slice(0, 4);

  function toggleHub(hub: BuyerHub) {
    setCriteria((prev) => ({
      ...prev,
      hubs: prev.hubs.includes(hub) ? prev.hubs.filter((item) => item !== hub) : [...prev.hubs, hub]
    }));
  }

  function toggleShortlist(id: string) {
    setShortlist((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        window.localStorage.setItem(SHORTLIST_KEY, JSON.stringify(next));
      } catch {
        /* stockage indisponible */
      }
      return next;
    });
    setSelectedId(id);
  }

  async function requestVisit() {
    if (!selected || visitName.trim().length < 2 || visitPhone.trim().length < 6) {
      setVisitMsg(copy.visitNeed);
      return;
    }
    const interest = `${visitMode} · ${loc(selected.title, locale)} · ${visitWhen || 'asap'}`;
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: visitName.trim(),
          phone: visitPhone.trim(),
          interest: interest.slice(0, 600),
          interest_property: selected.id,
          source: visitMode === 'whatsapp-video' ? 'whatsapp' : 'rdv'
        })
      });
      if (!res.ok) {
        setVisitMsg(copy.visitFailed);
        return;
      }
      window.localStorage.setItem(
        'tivela-buyer-visit',
        JSON.stringify({ listingId: selected.id, visitMode, visitName, visitPhone, visitWhen })
      );
      setVisitMsg(copy.visitSent);
    } catch {
      setVisitMsg(copy.visitFailed);
    }
  }

  function saveAlert() {
    window.localStorage.setItem('tivela-buyer-alert', JSON.stringify(criteria));
    if (preview) {
      setAlertMsg(copy.alertSaved);
      return;
    }
    // Alerte réelle côté serveur (saved_searches) : e-mail dès qu'un bien publié correspond.
    const category = criteria.typology === 'villa' || criteria.typology === 'penthouse' ? criteria.typology : undefined;
    const city = criteria.hubs[0];
    const asMad = criteria.budgetCurrency === 'EUR' ? convertAmount(criteria.budgetMax, 'EUR', 'MAD') : criteria.budgetMax;
    void (async () => {
      try {
        const res = await authedFetch('/api/workspace/searches', {
          method: 'POST',
          body: JSON.stringify({
            city,
            category,
            max_price: criteria.budgetMax > 0 ? Math.round(asMad) : undefined,
            currency: criteria.budgetMax > 0 && criteria.budgetCurrency !== 'EUR' ? criteria.budgetCurrency : undefined
          })
        });
        if (res && res.ok) {
          setAlertMsg(copy.alertSavedServer);
          return;
        }
        setAlertMsg(copy.alertNeedAccount);
      } catch {
        setAlertMsg(copy.alertSaved);
      }
    })();
  }

  const body = (
    <div className={`bg-[#FAF9F6] text-[#111111] ${preview ? '' : 'min-h-screen'}`}>
      <div className={`mx-auto max-w-[1280px] px-4 ${preview ? 'py-4' : 'py-8 md:px-8 md:py-10'}`}>
        {!preview ? (
          <div className="mb-8 max-w-3xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#736E66]">{copy.corridorEyebrow}</p>
            <MixedHeading
              as="h1"
              before={copy.corridorTitle}
              accent={copy.corridorAccent}
              className="mt-3 text-4xl leading-[1.05] md:text-5xl"
              accentClassName="text-[#111111]"
            />
            <p className="mt-4 text-sm leading-7 text-[#736E66] md:text-base">{copy.corridorLead}</p>
          </div>
        ) : null}

        {!preview ? <SavedSearchDesk locale={locale} /> : null}
        {!preview ? <div className="mb-6"><OnboardingChecklist locale={locale} /></div> : null}
        {!preview ? <DiasporaChecklist locale={locale} /> : null}
        {!preview ? <ActivationWizard locale={locale} zones={zones} /> : null}
        {!preview ? (
          <div className="mb-6 flex flex-wrap gap-2">
            <Link href="/workspace/investisseur" className="inline-flex min-h-11 items-center rounded-full border border-[#E7E3DC] bg-white px-4 text-xs font-semibold">
              {locale === 'en' ? 'Investor desk' : locale === 'ar' ? 'مكتب المستثمر' : 'Bureau investisseur'}
            </Link>
            <Link href="/diaspora" className="inline-flex min-h-11 items-center rounded-full border border-[#E7E3DC] bg-white px-4 text-xs font-semibold">
              {locale === 'en' ? 'Diaspora protocol' : locale === 'ar' ? 'مسار الجالية' : 'Protocole diaspora'}
            </Link>
            <Link href="/simulateur?tab=credit" className="inline-flex min-h-11 items-center rounded-full border border-[#E7E3DC] bg-white px-4 text-xs font-semibold">
              {locale === 'en' ? 'Mortgage simulator' : locale === 'ar' ? 'محاكي القرض' : 'Simulateur de crédit'}
            </Link>
            <Link href="/estimation" className="inline-flex min-h-11 items-center rounded-full border border-[#E7E3DC] bg-white px-4 text-xs font-semibold">
              {locale === 'en' ? 'Price estimate' : locale === 'ar' ? 'تقدير السعر' : 'Estimation de prix'}
            </Link>
            <Link href="/collection/comparer" className="inline-flex min-h-11 items-center rounded-full border border-[#E7E3DC] bg-white px-4 text-xs font-semibold">
              {locale === 'en' ? 'Compare' : locale === 'ar' ? 'مقارنة' : 'Comparateur'}
            </Link>
          </div>
        ) : null}
        <BuyerZoneDesk locale={locale} zones={zones} />

        {empty ? (
          <EmptyCatalog copy={copy} />
        ) : (
          <>
            <ol className="grid gap-2 md:grid-cols-4">
              {copy.steps.map((label, index) => {
                const active = index === step;
                const done = index < step;
                return (
                  <li key={label}>
                    <button
                      type="button"
                      onClick={() => setStep(index)}
                      className={`flex w-full flex-col rounded-[24px] border px-4 py-3 text-start transition ${
                        active
                          ? 'border-[#111111] bg-[#111111] text-white'
                          : done
                            ? 'border-[#E7E3DC] bg-white text-[#111111]'
                            : 'border-[#E7E3DC] bg-[#FAF9F6] text-[#736E66]'
                      }`}
                    >
                      <span className="text-[11px] font-semibold uppercase tracking-[0.16em]">{index + 1}</span>
                      <span className="mt-1 text-sm font-semibold">{label}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
            <p className="mt-3 text-sm text-[#736E66]">{copy.stepHints[step]}</p>

            <div className="mt-6 rounded-[32px] border border-[#E7E3DC] bg-white p-4 shadow-[0_18px_50px_-28px_rgba(17,17,17,0.18)] md:p-6">
              {step === 0 ? (
                <CriteriaStep
                  copy={copy}
                  locale={locale}
                  criteria={criteria}
                  matches={matches}
                  onIntent={(intent) => setCriteria((prev) => ({ ...prev, intent }))}
                  onHub={toggleHub}
                  onBudget={(budgetMax) => setCriteria((prev) => ({ ...prev, budgetMax }))}
                  onBudgetCurrency={(budgetCurrency) => setCriteria((prev) => ({ ...prev, budgetCurrency }))}
                  onYield={(minYield) => setCriteria((prev) => ({ ...prev, minYield }))}
                  onTypology={(typology) => setCriteria((prev) => ({ ...prev, typology }))}
                />
              ) : null}

              {step === 1 ? (
                <ShortlistStep
                  copy={copy}
                  locale={locale}
                  currency={currency}
                  listings={listings}
                  matches={matches}
                  shortlist={shortlist}
                  compareRows={compareRows}
                  onToggle={toggleShortlist}
                  onSelect={(id) => {
                    setSelectedId(id);
                    setStep(2);
                  }}
                />
              ) : null}

              {step === 2 ? (
                <FinanceStep
                  copy={copy}
                  locale={locale}
                  selected={selected}
                  shortlisted={shortlisted.length > 0 ? shortlisted : matches}
                  currency={currency}
                  downPct={downPct}
                  finance={finance}
                  onSelect={setSelectedId}
                  onCurrency={setCurrency}
                  onDown={setDownPct}
                />
              ) : null}

              {step === 3 ? (
                <VisitStep
                  copy={copy}
                  locale={locale}
                  selected={selected}
                  shortlisted={shortlisted.length > 0 ? shortlisted : matches}
                  visitMode={visitMode}
                  visitName={visitName}
                  visitPhone={visitPhone}
                  visitWhen={visitWhen}
                  visitMsg={visitMsg}
                  alertMsg={alertMsg}
                  onSelect={setSelectedId}
                  onMode={setVisitMode}
                  onName={setVisitName}
                  onPhone={setVisitPhone}
                  onWhen={setVisitWhen}
                  onVisit={requestVisit}
                  onAlert={saveAlert}
                />
              ) : null}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setStep((value) => Math.max(0, value - 1))}
                disabled={step === 0}
                className="rounded-full border border-[#E7E3DC] bg-white px-5 py-2.5 text-sm font-semibold disabled:opacity-40"
              >
                {copy.back}
              </button>
              {step < 3 ? (
                <button
                  type="button"
                  onClick={() => setStep((value) => Math.min(3, value + 1))}
                  className="rounded-full bg-[#111111] px-5 py-2.5 text-sm font-semibold text-white"
                >
                  {copy.next}
                </button>
              ) : preview ? (
                <Link href="/workspace/acheteur" className="rounded-full bg-[#111111] px-5 py-2.5 text-sm font-semibold text-white">
                  {copy.openFull}
                </Link>
              ) : (
                <Link href="/signup?role=buyer" className="rounded-full bg-[#111111] px-5 py-2.5 text-sm font-semibold text-white">
                  {copy.signup}
                </Link>
              )}
            </div>
            <p className="mt-4 text-xs leading-6 text-[#736E66]">{copy.assumptions}</p>
          </>
        )}
      </div>
    </div>
  );

  if (preview) return body;
  return <WorkspaceAppChrome roleLabel={copy.corridorEyebrow}>{body}</WorkspaceAppChrome>;
}

/** Catalogue vide : état guidé éditorial, brief réel via /api/leads + lien marché. */
function EmptyCatalog({ copy }: { copy: ReturnType<typeof buyerCopy> }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [project, setProject] = useState('');
  const [msg, setMsg] = useState<string | null>(null);

  async function sendBrief() {
    if (name.trim().length < 2 || phone.trim().length < 6) {
      setMsg(copy.emptyNeed);
      return;
    }
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          interest: project.trim().slice(0, 600) || null,
          source: 'web'
        })
      });
      if (!res.ok) {
        setMsg(copy.emptyError);
        return;
      }
      setName('');
      setPhone('');
      setProject('');
      setMsg(copy.emptySent);
    } catch {
      setMsg(copy.emptyError);
    }
  }

  return (
    <section className="overflow-hidden rounded-[32px] border border-[#E7E3DC] bg-white shadow-[0_18px_50px_-28px_rgba(17,17,17,0.18)]">
      <div className="border-b border-[#E7E3DC] bg-[#FAF9F6] px-6 py-10 md:px-12">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#736E66]">{copy.emptyEyebrow}</p>
        <h2 className="mt-3 max-w-3xl font-display text-3xl leading-tight tracking-tight text-[#111111] md:text-5xl">
          {copy.emptyTitle}
        </h2>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-[#736E66] md:text-base">{copy.emptyLead}</p>
      </div>
      <div className="grid gap-8 px-6 py-8 md:grid-cols-[1.1fr_0.9fr] md:px-12 md:py-10">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#736E66]">{copy.emptyCta}</p>
          <div className="mt-4 grid gap-3">
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder={copy.emptyName}
              className="rounded-2xl border border-[#E7E3DC] bg-[#FAF9F6] px-4 py-3 text-base md:text-sm"
            />
            <input
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder={copy.emptyPhone}
              className="rounded-2xl border border-[#E7E3DC] bg-[#FAF9F6] px-4 py-3 text-base md:text-sm"
            />
            <textarea
              value={project}
              onChange={(event) => setProject(event.target.value)}
              placeholder={copy.emptyProject}
              rows={4}
              className="rounded-2xl border border-[#E7E3DC] bg-[#FAF9F6] px-4 py-3 text-base md:text-sm"
            />
          </div>
          <button
            type="button"
            onClick={sendBrief}
            className="mt-4 inline-flex min-h-11 items-center rounded-full bg-[#111111] px-5 text-sm font-semibold text-white"
          >
            {copy.emptyCta}
          </button>
          {msg ? <p className="mt-3 text-sm text-[#736E66]">{msg}</p> : null}
        </div>
        <div className="flex flex-col justify-between rounded-[24px] border border-[#E5E1D8] bg-[#FAF9F6] p-6">
          <div>
            <p className="font-display text-xl tracking-tight text-[#111111]">{copy.emptyMarketTitle}</p>
            <p className="mt-2 text-sm leading-7 text-[#736E66]">{copy.emptyMarketBody}</p>
          </div>
          <Link
            href="/marche"
            className="mt-5 inline-flex w-fit rounded-full border border-[#111111] px-5 py-2.5 text-sm font-semibold text-[#111111]"
          >
            {copy.emptyMarketCta}
          </Link>
        </div>
      </div>
    </section>
  );
}

function CriteriaStep({
  copy,
  locale,
  criteria,
  matches,
  onIntent,
  onHub,
  onBudget,
  onBudgetCurrency,
  onYield,
  onTypology
}: {
  copy: ReturnType<typeof buyerCopy>;
  locale: string;
  criteria: BuyerCriteria;
  matches: BuyerListing[];
  onIntent: (intent: BuyerIntent) => void;
  onHub: (hub: BuyerHub) => void;
  onBudget: (value: number) => void;
  onBudgetCurrency: (value: BuyerCurrency) => void;
  onYield: (value: number) => void;
  onTypology: (value: BuyerTypology | 'all') => void;
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
      <div className="space-y-5">
        <fieldset>
          <legend className="text-xs font-semibold uppercase tracking-[0.14em] text-[#736E66]">{copy.intent}</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {INTENTS.map((intent) => (
              <button
                key={intent}
                type="button"
                onClick={() => onIntent(intent)}
                className={`rounded-full px-3 py-1.5 text-sm ${
                  criteria.intent === intent ? 'bg-[#111111] text-white' : 'border border-[#E7E3DC] bg-[#FAF9F6]'
                }`}
              >
                {copy.intents[intent]}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="text-xs font-semibold uppercase tracking-[0.14em] text-[#736E66]">{copy.hubs}</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {HUBS.map((hub) => (
              <button
                key={hub.id}
                type="button"
                onClick={() => onHub(hub.id)}
                className={`rounded-full px-3 py-1.5 text-sm ${
                  criteria.hubs.includes(hub.id) ? 'bg-[#111111] text-white' : 'border border-[#E7E3DC] bg-[#FAF9F6]'
                }`}
              >
                {loc(hub.label, locale)}
              </button>
            ))}
          </div>
        </fieldset>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#736E66]">{copy.budget}</span>
            <div className="mt-2 flex gap-2">
              <input
                type="number"
                min={500000}
                step={50000}
                value={criteria.budgetMax}
                onChange={(event) => onBudget(Number(event.target.value) || 0)}
                className="w-full rounded-2xl border border-[#E7E3DC] bg-[#FAF9F6] px-4 py-3 text-sm"
              />
              <select
                value={criteria.budgetCurrency}
                onChange={(event) => onBudgetCurrency(event.target.value as BuyerCurrency)}
                className="rounded-2xl border border-[#E7E3DC] bg-white px-3 py-3 text-sm"
              >
                {CURRENCIES.map((code) => (
                  <option key={code} value={code}>
                    {code}
                  </option>
                ))}
              </select>
            </div>
          </label>
          <label className="block">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#736E66]">
              {copy.minYield} · {formatBuyerPct(criteria.minYield / 100, locale)}
            </span>
            <input
              type="range"
              min={0}
              max={8}
              step={0.1}
              value={criteria.minYield}
              onChange={(event) => onYield(Number(event.target.value))}
              className="mt-4 w-full accent-[#111111]"
            />
          </label>
        </div>
        <fieldset>
          <legend className="text-xs font-semibold uppercase tracking-[0.14em] text-[#736E66]">{copy.typology}</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {TYPOLOGIES.map((typology) => (
              <button
                key={typology}
                type="button"
                onClick={() => onTypology(typology)}
                className={`rounded-full px-3 py-1.5 text-sm ${
                  criteria.typology === typology ? 'bg-[#111111] text-white' : 'border border-[#E7E3DC] bg-[#FAF9F6]'
                }`}
              >
                {typology === 'all' ? copy.allTypes : copy.types[typology]}
              </button>
            ))}
          </div>
        </fieldset>
      </div>
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#736E66]">
          {copy.matching} · {matches.length}
        </p>
        <div className="mt-3 space-y-3">
          {matches.length === 0 ? <p className="text-sm text-[#736E66]">{copy.noMatch}</p> : null}
          {matches.map((listing) => (
            <ListingChip key={listing.id} listing={listing} locale={locale} currency={criteria.budgetCurrency} />
          ))}
        </div>
      </div>
    </div>
  );
}

function ShortlistStep({
  copy,
  locale,
  currency,
  listings,
  matches,
  shortlist,
  compareRows,
  onToggle,
  onSelect
}: {
  copy: ReturnType<typeof buyerCopy>;
  locale: string;
  currency: BuyerCurrency;
  listings: BuyerListing[];
  matches: BuyerListing[];
  shortlist: string[];
  compareRows: BuyerListing[];
  onToggle: (id: string) => void;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="space-y-6">
      <div className="grid gap-3 md:grid-cols-2">
        {listings.map((listing) => {
          const saved = shortlist.includes(listing.id);
          const yields = yieldFor(listing);
          return (
            <article key={listing.id} className="overflow-hidden rounded-[24px] border border-[#E7E3DC] bg-[#FAF9F6]">
              <div className="relative h-40">
                <ListingFigure listing={listing} locale={locale} />
              </div>
              <div className="p-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#736E66]">
                  {hubLabel(listing.hub, locale)} · {loc(listing.zone, locale)}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <h3 className="text-lg font-semibold">{loc(listing.title, locale)}</h3>
                  {goldenVisaFor(listing).eligible ? (
                    <span className="rounded-full bg-[#111111] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-white">
                      {copy.visaBadge}
                    </span>
                  ) : null}
                </div>
                <p className="mt-2 text-sm text-[#736E66]">
                  {formatBuyerMoney(acquisitionFor(listing, currency).priceDisplay, currency, locale)}
                  {' · '}
                  {yields ? `${formatBuyerPct(yields.netYieldOnTotalCost, locale)} ${copy.netYield}` : '—'}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onToggle(listing.id)}
                    className={`inline-flex min-h-11 items-center rounded-full px-3 text-xs font-semibold ${
                      saved ? 'bg-[#111111] text-white' : 'border border-[#E7E3DC] bg-white'
                    }`}
                  >
                    {saved ? copy.removeShortlist : copy.addShortlist}
                  </button>
                  {saved ? (
                    <button type="button" onClick={() => onSelect(listing.id)} className="rounded-full border border-[#E7E3DC] px-3 py-1.5 text-xs">
                      {copy.useForFinance}
                    </button>
                  ) : null}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <div>
        <h3 className="text-xl font-semibold">{copy.compare}</h3>
        <p className="mt-2 max-w-3xl text-sm leading-7 text-[#736E66]">{copy.compareLead}</p>
        {compareRows.length === 0 ? (
          <p className="mt-4 rounded-2xl border border-[#E5E1D8] bg-[#FAF9F6] px-4 py-3 text-sm text-[#736E66]">
            {copy.compareEmpty}
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-[720px] w-full border-separate border-spacing-0 text-sm">
              <thead>
                <tr>
                  <th className="sticky start-0 bg-white px-3 py-2 text-start text-xs uppercase tracking-[0.12em] text-[#736E66]">{copy.metric}</th>
                  {compareRows.map((listing) => (
                    <th key={listing.id} className="px-3 py-2 text-start font-semibold">
                      {loc(listing.zone, locale)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <CompareRow
                  label={copy.priceSqm}
                  values={compareRows.map((listing) =>
                    listing.surfaceSqm > 0
                      ? formatBuyerMoney(acquisitionFor(listing, currency).pricePerSqmDisplay, currency, locale)
                      : '—'
                  )}
                />
                <CompareRow
                  label={copy.netYield}
                  values={compareRows.map((listing) => {
                    const yields = yieldFor(listing);
                    return yields ? formatBuyerPct(yields.netYieldOnTotalCost, locale) : '—';
                  })}
                />
                <CompareRow
                  label={copy.fees}
                  values={compareRows.map((listing) => loc(acquisitionFor(listing, currency).feeLabel, locale))}
                />
                <CompareRow
                  label={copy.totalCost}
                  values={compareRows.map((listing) => formatBuyerMoney(acquisitionFor(listing, currency).totalDisplay, currency, locale))}
                />
                <CompareRow
                  label={copy.goldenVisa}
                  values={compareRows.map((listing) =>
                    goldenVisaFor(listing).eligible ? copy.visaBadge : copy.goldenVisaNo
                  )}
                />
              </tbody>
            </table>
          </div>
        )}
        <p className="mt-3 text-xs leading-6 text-[#736E66]">
          {copy.taxNoteMa} {copy.taxNoteAe}
        </p>
      </div>
    </div>
  );
}

function FinanceStep({
  copy,
  locale,
  selected,
  shortlisted,
  currency,
  downPct,
  finance,
  onSelect,
  onCurrency,
  onDown
}: {
  copy: ReturnType<typeof buyerCopy>;
  locale: string;
  selected: BuyerListing | null;
  shortlisted: BuyerListing[];
  currency: BuyerCurrency;
  downPct: number;
  finance: ReturnType<typeof financingFor> | null;
  onSelect: (id: string) => void;
  onCurrency: (value: BuyerCurrency) => void;
  onDown: (value: number) => void;
}) {
  if (!selected || !finance) {
    return <p className="text-sm text-[#736E66]">{copy.pickAsset}</p>;
  }
  const visa = goldenVisaFor(selected);
  const yields = yieldFor(selected);
  const nativeCurrency: BuyerCurrency = selected.currency === 'AED' ? 'AED' : 'MAD';
  return (
    <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#736E66]">{copy.selectedAsset}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {shortlisted.map((listing) => (
            <button
              key={listing.id}
              type="button"
              onClick={() => onSelect(listing.id)}
              className={`rounded-full px-3 py-1.5 text-sm ${
                selected.id === listing.id ? 'bg-[#111111] text-white' : 'border border-[#E7E3DC]'
              }`}
            >
              {loc(listing.zone, locale)}
            </button>
          ))}
        </div>
        <div className="relative mt-4 h-48 overflow-hidden rounded-[24px]">
          <ListingFigure listing={selected} locale={locale} />
        </div>
        <h3 className="mt-3 text-xl font-semibold">{loc(selected.title, locale)}</h3>
        <p className="mt-1 text-sm text-[#736E66]">
          {hubLabel(selected.hub, locale)} · {selected.surfaceSqm > 0 ? `${selected.surfaceSqm} m²` : '—'}
        </p>
        <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
          <Stat label={copy.occupancy} value={selected.occupancy != null ? formatBuyerPct(selected.occupancy, locale, 0) : '—'} />
          <Stat label={copy.charges} value={selected.annualCharges != null ? formatBuyerMoney(selected.annualCharges, nativeCurrency, locale) : '—'} />
          <Stat label={copy.tax} value={yields ? formatBuyerMoney(yields.tax, nativeCurrency, locale) : '—'} />
          <Stat label={copy.netIncome} value={yields ? formatBuyerMoney(yields.netAnnual, nativeCurrency, locale) : '—'} />
        </dl>
        <div className="mt-4 rounded-2xl border border-[#E7E3DC] bg-[#FAF9F6] px-4 py-3 text-sm">
          <p className="font-semibold">{copy.goldenVisa}</p>
          <p className="mt-1 text-[#736E66]">{visa.eligible ? copy.goldenVisaYes : copy.goldenVisaNo}</p>
          {visa.eligible ? (
            <span className="mt-2 inline-flex rounded-full bg-[#111111] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-white">
              {copy.visaBadge}
            </span>
          ) : null}
        </div>
      </div>
      <div>
        <h3 className="text-xl font-semibold">{copy.financeTitle}</h3>
        <p className="mt-2 text-sm leading-7 text-[#736E66]">{copy.financeLead}</p>
        <div className="mt-5 flex flex-wrap gap-2">
          {CURRENCIES.map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => onCurrency(code)}
              className={`rounded-full px-3 py-1.5 text-sm ${currency === code ? 'bg-[#111111] text-white' : 'border border-[#E7E3DC]'}`}
            >
              {code}
            </button>
          ))}
        </div>
        <label className="mt-5 block">
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#736E66]">
            {copy.downPayment} · {downPct} %
          </span>
          <input
            type="range"
            min={10}
            max={100}
            step={5}
            value={downPct}
            onChange={(event) => onDown(Number(event.target.value))}
            className="mt-3 w-full accent-[#111111]"
          />
        </label>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <Stat label={copy.monthly} value={formatBuyerMoney(finance.monthly, currency, locale)} />
          <Stat label={copy.cashNeeded} value={formatBuyerMoney(finance.cashNeeded, currency, locale)} />
          <Stat label={copy.cashOnCash} value={finance.cashOnCash != null ? formatBuyerPct(finance.cashOnCash, locale) : '—'} />
        </div>
        <div className="mt-5 h-3 overflow-hidden rounded-full bg-[#E5E1D8]">
          <div className="h-full bg-[#111111]" style={{ width: `${downPct}%` }} />
        </div>
        <p className="mt-3 text-xs leading-6 text-[#736E66]">
          {copy.rateNote} · {copy.years}
        </p>
      </div>
    </div>
  );
}

function VisitStep({
  copy,
  locale,
  selected,
  shortlisted,
  visitMode,
  visitName,
  visitPhone,
  visitWhen,
  visitMsg,
  alertMsg,
  onSelect,
  onMode,
  onName,
  onPhone,
  onWhen,
  onVisit,
  onAlert
}: {
  copy: ReturnType<typeof buyerCopy>;
  locale: string;
  selected: BuyerListing | null;
  shortlisted: BuyerListing[];
  visitMode: VisitMode;
  visitName: string;
  visitPhone: string;
  visitWhen: string;
  visitMsg: string | null;
  alertMsg: string | null;
  onSelect: (id: string) => void;
  onMode: (mode: VisitMode) => void;
  onName: (value: string) => void;
  onPhone: (value: string) => void;
  onWhen: (value: string) => void;
  onVisit: () => void;
  onAlert: () => void;
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div>
        <h3 className="text-xl font-semibold">{copy.visitTitle}</h3>
        <p className="mt-2 text-sm leading-7 text-[#736E66]">{copy.visitLead}</p>
        {selected ? (
          <>
            <div className="mt-4 flex flex-wrap gap-2">
              {shortlisted.map((listing) => (
                <button
                  key={listing.id}
                  type="button"
                  onClick={() => onSelect(listing.id)}
                  className={`rounded-full px-3 py-1.5 text-sm ${
                    selected?.id === listing.id ? 'bg-[#111111] text-white' : 'border border-[#E7E3DC]'
                  }`}
                >
                  {loc(listing.zone, locale)}
                </button>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {(['in-person', 'whatsapp-video'] as VisitMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onMode(mode)}
                  className={`rounded-full px-3 py-1.5 text-sm ${visitMode === mode ? 'bg-[#111111] text-white' : 'border border-[#E7E3DC]'}`}
                >
                  {copy.modes[mode]}
                </button>
              ))}
            </div>
            <div className="mt-4 grid gap-3">
              <input value={visitName} onChange={(event) => onName(event.target.value)} placeholder={copy.visitName} className="rounded-2xl border border-[#E7E3DC] bg-[#FAF9F6] px-4 py-3 text-base md:text-sm" />
              <input value={visitPhone} onChange={(event) => onPhone(event.target.value)} placeholder={copy.visitPhone} className="rounded-2xl border border-[#E7E3DC] bg-[#FAF9F6] px-4 py-3 text-base md:text-sm" />
              <input value={visitWhen} onChange={(event) => onWhen(event.target.value)} placeholder={copy.visitWhen} className="rounded-2xl border border-[#E7E3DC] bg-[#FAF9F6] px-4 py-3 text-base md:text-sm" />
            </div>
            <button type="button" onClick={onVisit} className="mt-4 inline-flex min-h-11 items-center rounded-full bg-[#111111] px-5 text-sm font-semibold text-white">
              {copy.requestVisit}
            </button>
            {visitMsg ? <p className="mt-3 text-sm text-[#736E66]">{visitMsg}</p> : null}
          </>
        ) : (
          <p className="mt-4 text-sm text-[#736E66]">{copy.pickAsset}</p>
        )}
      </div>
      <div>
        <h3 className="text-xl font-semibold">{copy.alertTitle}</h3>
        <p className="mt-2 text-sm leading-7 text-[#736E66]">{copy.alertLead}</p>
        <button type="button" onClick={onAlert} className="mt-4 rounded-full border border-[#111111] px-5 py-2.5 text-sm font-semibold">
          {copy.saveAlert}
        </button>
        {alertMsg ? <p className="mt-3 text-sm text-[#736E66]">{alertMsg}</p> : null}
        <div className="mt-8 rounded-[24px] border border-[#E7E3DC] bg-[#FAF9F6] p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#736E66]">{copy.closing}</p>
          <p className="mt-2 text-sm leading-7 text-[#736E66]">{copy.closingLead}</p>
        </div>
      </div>
    </div>
  );
}

/**
 * Visuel de bien : photo réelle de la galerie si présente, sinon
 * un pastille éditoriale neutre — jamais d'image empruntée à un autre bien.
 */
function ListingFigure({ listing, locale, sizes = '(max-width: 768px) 100vw, 50vw' }: {
  listing: BuyerListing;
  locale: string;
  sizes?: string;
}) {
  if (!listing.photo || !listing.photoAlt) {
    return (
      <div className="absolute inset-0 grid place-items-center bg-[#E5E1D8]">
        <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#736E66]">Tivela</span>
      </div>
    );
  }
  if (listing.photo.startsWith('/')) {
    return (
      <Image
        src={listing.photo}
        alt={loc(listing.photoAlt, locale)}
        fill
        className="object-cover"
        sizes={sizes}
      />
    );
  }
  // Visuel distant (stockage object) : <img> natif pour éviter la
  // configuration de domaine next/image.
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={listing.photo} alt={loc(listing.photoAlt, locale)} className="absolute inset-0 h-full w-full object-cover" />
  );
}

function ListingChip({
  listing,
  locale,
  currency
}: {
  listing: BuyerListing;
  locale: string;
  currency: BuyerCurrency;
}) {
  const acquisition = acquisitionFor(listing, currency);
  return (
    <div className="flex gap-3 rounded-[20px] border border-[#E7E3DC] bg-[#FAF9F6] p-2">
      <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-2xl">
        <ListingFigure listing={listing} locale={locale} sizes="80px" />
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold">{loc(listing.title, locale)}</p>
        <p className="text-xs text-[#736E66]">
          {hubLabel(listing.hub, locale)} · {formatBuyerMoney(acquisition.priceDisplay, currency, locale)}
        </p>
      </div>
    </div>
  );
}

function CompareRow({ label, values }: { label: string; values: string[] }) {
  return (
    <tr className="border-t border-[#E7E3DC]">
      <th className="sticky start-0 bg-white px-3 py-3 text-start font-medium text-[#736E66]">{label}</th>
      {values.map((value, index) => (
        <td key={`${label}-${index}`} className="px-3 py-3">
          {value}
        </td>
      ))}
    </tr>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-[#E7E3DC] bg-[#FAF9F6] px-4 py-3">
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#736E66]">{label}</p>
      <p className="mt-1 text-sm font-semibold">{value}</p>
    </div>
  );
}
