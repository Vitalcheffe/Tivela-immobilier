'use client';

import { useEffect, useMemo, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { authedFetch, useWorkspaceLeads, useWorkspaceMandates, useWorkspacePitches } from '@/lib/workspace-api';
import { agentCopy } from './copy';
import { loc3 } from './locale';
import { convertDesk, formatDesk, formatPct, type DeskCurrency } from './money';
import {
  AGENT_CITIES,
  DEFAULT_COMMISSION_PCT,
  TIVELA_AGENT_KEEP,
  TRADITIONAL_AGENT_KEEP,
  buyerWhatsappHref,
  buildDailyActions,
  expectedMonthlyNet,
  filterRadar,
  formatPrice,
  grossCommission,
  mapApiMandates,
  mapLeadsToMatches,
  pitchedListingIds,
  tivelaNet,
  traditionalNet,
  type DailyAction,
  type MarketSide,
  type RadarMandate,
  type ScriptLang
} from './model';
import { CurrencyToggle, DeskShell, Eyebrow, Field, Panel, Pill, inputClass } from './ui';
import { WorkspaceShell } from '@/components/workspace-os/WorkspaceShell';
import { osCopy } from '@/components/workspace-os/copy';
import { DonutChart, GradientBars, KpiCounter, bucketByDay } from '@/components/workspace-os/charts';
import { NextAction } from '@/components/workspace-os/NextAction';
import { ScenarioLab } from '@/components/workspace-os/ScenarioLab';
import { DealRadar } from '@/components/workspace-os/DealRadar';
import { ListingStudio } from '@/components/workspace-os/ListingStudio';
import { OsChecklist } from '@/components/workspace-os/primitives';

type Section = 'today' | 'radar' | 'split' | 'match';
type PitchState = 'idle' | 'sending' | 'sent' | 'error' | 'exists' | 'unauthorized';

export function AgentWorkspace({
  locale,
  variant = 'full'
}: {
  locale: string;
  variant?: 'full' | 'preview';
}) {
  const copy = agentCopy(locale);
  const preview = variant === 'preview';
  const [section, setSection] = useState<Section>('today');
  const [currency, setCurrency] = useState<DeskCurrency>('MAD');
  const [side, setSide] = useState<MarketSide>('all');
  const [city, setCity] = useState<string>('all');
  const [doneIds, setDoneIds] = useState<Set<string>>(new Set());
  const [drafts, setDrafts] = useState<Record<string, { commission: string; plan: string; state: PitchState }>>({});
  const [price, setPrice] = useState(8_900_000);
  const [priceCurrency, setPriceCurrency] = useState<'MAD' | 'AED'>('MAD');
  const [rate, setRate] = useState(2.4);
  const [keepTivela, setKeepTivela] = useState(TIVELA_AGENT_KEEP);
  const [keepAgency, setKeepAgency] = useState(TRADITIONAL_AGENT_KEEP);
  const [cobroker, setCobroker] = useState(0);
  const [closes, setCloses] = useState(2);
  const [scriptLang, setScriptLang] = useState<ScriptLang>(locale === 'ar' || locale === 'en' ? locale : 'fr');

  const mandatesState = useWorkspaceMandates();
  const leadsState = useWorkspaceLeads();
  const pitchesState = useWorkspacePitches();

  const radarAll = useMemo(() => mapApiMandates(mandatesState.data), [mandatesState.data]);
  const radar = useMemo(() => filterRadar(radarAll, side, city), [radarAll, side, city]);
  const pitchedIds = useMemo(() => pitchedListingIds(pitchesState.data), [pitchesState.data]);
  const matches = useMemo(() => mapLeadsToMatches(leadsState.data), [leadsState.data]);
  const actions = useMemo(
    () =>
      buildDailyActions(radarAll, leadsState.data, pitchedIds).map((action) => ({
        ...action,
        done: doneIds.has(action.id)
      })),
    [radarAll, leadsState.data, pitchedIds, doneIds]
  );

  const authState =
    mandatesState.auth === 'authenticated' || leadsState.auth === 'authenticated'
      ? 'authenticated'
      : mandatesState.auth === 'checking' || leadsState.auth === 'checking'
        ? 'checking'
        : 'signed-out';

  const remaining = actions.filter((a) => !a.done).length;
  const nativePriceMad = priceCurrency === 'MAD' ? price : convertDesk(price, 'AED', 'MAD');
  const gross = grossCommission(price, rate);
  const trad = traditionalNet(price, rate, keepAgency);
  const tivela = tivelaNet(price, rate, keepTivela, cobroker);
  const monthly = expectedMonthlyNet(closes, nativePriceMad, rate);

  async function sendPitch(mandate: RadarMandate) {
    const draft = drafts[mandate.listingId] ?? { commission: String(DEFAULT_COMMISSION_PCT), plan: '', state: 'idle' as PitchState };
    const commission = Number(draft.commission);
    if (!Number.isFinite(commission) || commission <= 0 || commission > 15 || draft.plan.trim().length < 8) {
      setDrafts((prev) => ({ ...prev, [mandate.listingId]: { ...draft, state: 'error' } }));
      return;
    }
    setDrafts((prev) => ({ ...prev, [mandate.listingId]: { ...draft, state: 'sending' } }));
    const res = await authedFetch('/api/workspace/pitches', {
      method: 'POST',
      body: JSON.stringify({
        listing_id: mandate.listingId,
        seller_id: mandate.sellerId,
        commission_pct: commission,
        exclusivity_days: 90,
        pitch_message: draft.plan.trim(),
        marketing_plan_json: { plan: draft.plan.trim(), kind: 'agent' }
      })
    });
    if (!res) {
      setDrafts((prev) => ({ ...prev, [mandate.listingId]: { ...draft, state: 'error' } }));
      return;
    }
    if (res.status === 401 || res.status === 403) {
      setDrafts((prev) => ({ ...prev, [mandate.listingId]: { ...draft, state: 'unauthorized' } }));
      return;
    }
    if (res.status === 409 || res.status === 404) {
      setDrafts((prev) => ({ ...prev, [mandate.listingId]: { ...draft, state: 'exists' } }));
      return;
    }
    if (!res.ok) {
      setDrafts((prev) => ({ ...prev, [mandate.listingId]: { ...draft, state: 'error' } }));
      return;
    }
    setDrafts((prev) => ({ ...prev, [mandate.listingId]: { ...draft, state: 'sent' } }));
    pitchesState.refetch?.();
  }

  function markDone(id: DailyAction['id']) {
    setDoneIds((prev) => new Set(prev).add(id));
  }

  const nav: { id: Section; label: string }[] = [
    { id: 'today', label: copy.navToday },
    { id: 'radar', label: copy.navRadar },
    { id: 'split', label: copy.navSplit },
    { id: 'match', label: copy.navMatch }
  ];

  const os = osCopy(locale);
  const leadSeries = bucketByDay(
    leadsState.data.map((lead) => lead.createdAt),
    7
  );
  const body = (
    <DeskShell preview={preview}>
      <div className={preview ? 'p-3 md:p-4' : ''}>
        {!preview ? (
          <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight md:text-4xl">
                {copy.workspaceTitle.split(' ')[0]} <em className="font-editorial">{copy.workspaceTitle.split(' ').slice(1).join(' ')}</em>
              </h1>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <CurrencyToggle value={currency} onChange={setCurrency} />
              <Link href="/pour-agents" className="rounded-full border border-[#E7E3DC] bg-white px-4 py-2 text-xs font-semibold">
                {copy.landingEyebrow}
              </Link>
            </div>
          </header>
        ) : (
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#736E66]">{copy.previewEyebrow}</p>
            <CurrencyToggle value={currency} onChange={setCurrency} />
          </div>
        )}

        {!preview ? <AgentClocks locale={locale} /> : null}
        {!preview ? (
          <div className="mb-4">
            <NextAction
              title={remaining > 0 ? copy.navToday : copy.navRadar}
              cta={copy.navRadar}
              onClick={() => setSection(remaining > 0 ? 'today' : 'radar')}
            />
          </div>
        ) : null}
        {!preview ? (
          <div className="mb-4">
            <ScenarioLab locale={locale} />
          </div>
        ) : null}
        {!preview ? (
          <div className="mb-4">
            <DealRadar
              locale={locale}
              leads={leadsState.data.map((lead) => ({
                id: lead.id,
                name: lead.name,
                budget: lead.budget,
                currency: lead.currency,
                interest: lead.interest,
                score: lead.leadScore,
                status: lead.status,
                createdAt: lead.createdAt
              }))}
            />
          </div>
        ) : null}
        {!preview ? (
          <div className="mb-4">
            <ListingStudio locale={locale} role="agent" />
          </div>
        ) : null}
        {!preview ? (
          <div className="tivela-os-grid mb-4" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}>
            <Panel>
              <KpiCounter label={copy.navRadar} value={String(radarAll.length)} hint="mandats ouverts réels" />
            </Panel>
            <Panel>
              <KpiCounter label={copy.navMatch} value={String(matches.length)} hint="leads masqués, score réel" />
            </Panel>
            <Panel>
              <KpiCounter label={copy.navToday} value={String(remaining)} hint="actions restantes" />
            </Panel>
          </div>
        ) : null}
        {!preview ? (
          <div className="tivela-os-grid mb-4" style={{ gridTemplateColumns: '1.2fr 0.8fr' }}>
            <Panel>
              <Eyebrow>{copy.navMatch}</Eyebrow>
              <GradientBars series={leadSeries} emptyLabel={os.emptyChart} />
            </Panel>
            <Panel>
              <DonutChart
                emptyLabel={os.emptyChart}
                center={String(radarAll.length)}
                caption={copy.navRadar}
                slices={[
                  { label: copy.marketMa, value: radarAll.filter((m) => m.country === 'MA').length, color: '#2f55ff' },
                  { label: copy.marketAe, value: radarAll.filter((m) => m.country === 'AE').length, color: '#ff5fa8' }
                ]}
              />
            </Panel>
          </div>
        ) : null}
        {!preview && radarAll.length === 0 && matches.length === 0 ? (
          <div className="mb-4">
            <OsChecklist
              title={os.onboarding}
              items={[
                { id: 'login', label: os.login, done: authState === 'authenticated', href: '/login' },
                { id: 'radar', label: copy.navRadar, done: radarAll.length > 0, onClick: () => setSection('radar') },
                { id: 'match', label: copy.navMatch, done: matches.length > 0, onClick: () => setSection('match') }
              ]}
            />
          </div>
        ) : null}

        <div className="mb-4 flex flex-wrap gap-2">
          {nav.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSection(item.id)}
              className={`rounded-full px-4 py-2 text-xs font-semibold ${
                section === item.id ? 'bg-[#111111] text-white' : 'border border-[#E7E3DC] bg-white text-[#111111]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <Panel className="mb-4">
          <Eyebrow>{copy.nbaEyebrow}</Eyebrow>
          <p className="mt-2 text-sm leading-relaxed text-[#111111]">
            {remaining > 0 ? loc3(locale, actions.find((a) => !a.done)?.detail ?? actions[0].detail) : copy.nbaEmpty}
          </p>
          <button
            type="button"
            onClick={() => {
              const next = actions.find((a) => !a.done);
              if (!next) setSection('radar');
              else if (next.id === 'pitch') setSection('radar');
              else if (next.id === 'whatsapp') setSection('match');
              else setSection('today');
            }}
            className="mt-3 rounded-full bg-[#111111] px-4 py-2 text-xs font-semibold text-white"
          >
            {copy.navRadar}
          </button>
        </Panel>

        {section === 'today' && (
          <Panel className="mb-4">
            <h2 className="font-display text-2xl font-semibold">
              {copy.routineTitle.split(' ')[0]} <em className="font-editorial">{copy.routineTitle.split(' ').slice(1).join(' ')}</em>
            </h2>
            <p className="mt-1 text-sm text-[#736E66]">{copy.routineLead}</p>
            <ol className="mt-4 grid gap-3 md:grid-cols-3">
              {actions.map((action, index) => (
                <li key={action.id} className="rounded-2xl border border-[#E7E3DC] p-4">
                  <p className="text-[11px] font-semibold tracking-[0.16em] text-[#736E66]">0{index + 1}</p>
                  <h3 className="mt-2 text-sm font-semibold">{loc3(locale, action.title)}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#736E66]">{loc3(locale, action.detail)}</p>
                  <button
                    type="button"
                    onClick={() => {
                      markDone(action.id);
                      if (action.id === 'pitch') setSection('radar');
                      if (action.id === 'whatsapp') setSection('match');
                    }}
                    className={`mt-3 rounded-full px-3 py-1.5 text-[11px] font-semibold ${
                      action.done ? 'bg-[#E4EFE8] text-[#1F4D38]' : 'bg-[#111111] text-white'
                    }`}
                  >
                    {action.done ? copy.done : copy.markDone}
                  </button>
                </li>
              ))}
            </ol>
          </Panel>
        )}

        {(section === 'radar' || (preview && section === 'today')) && (
          <Panel className="mb-4">
            <h2 className="font-display text-2xl font-semibold">
              {copy.radarTitle.split(' ')[0]} <em className="font-editorial">{copy.radarTitle.split(' ').slice(1).join(' ')}</em>
            </h2>
            <p className="mt-1 text-sm text-[#736E66]">{copy.radarLead}</p>
            {radarAll.length === 0 ? (
              <div className="mt-4">
                <GuidedCard
                  eyebrow={copy.previewEyebrow}
                  title={copy.emptyRadarTitle}
                  body={copy.emptyRadarBody}
                  ctaLabel={copy.emptyRadarCta}
                  ctaHref="/vendre-express"
                />
              </div>
            ) : (
              <>
                <div className="mt-4 flex flex-wrap gap-2">
                  {(['all', 'MA', 'AE'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        setSide(m);
                        setCity('all');
                      }}
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold ${side === m ? 'bg-[#111111] text-white' : 'bg-[#E7E3DC]'}`}
                    >
                      {m === 'all' ? copy.marketAll : m === 'MA' ? copy.marketMa : copy.marketAe}
                    </button>
                  ))}
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setCity('all')}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${city === 'all' ? 'bg-[#111111] text-white' : 'border border-[#E7E3DC]'}`}
                  >
                    {copy.allCities}
                  </button>
                  {AGENT_CITIES.filter((c) => side === 'all' || c.country === side).map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setCity(c.id)}
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold ${city === c.id ? 'bg-[#111111] text-white' : 'border border-[#E7E3DC]'}`}
                    >
                      {loc3(locale, c.label)}
                    </button>
                  ))}
                </div>
                <div className="mt-4 grid gap-4 lg:grid-cols-2">
                  {radar.map((mandate) => {
                    const alreadyPitched = pitchedIds.has(mandate.listingId);
                    const draft = drafts[mandate.listingId] ?? {
                      commission: String(DEFAULT_COMMISSION_PCT),
                      plan: '',
                      state: 'idle' as PitchState
                    };
                    return (
                      <article key={mandate.id} className="rounded-2xl border border-[#E7E3DC] p-4">
                        <div className="flex flex-wrap gap-2">
                          <Pill tone={mandate.verified ? 'emerald' : 'stone'}>{mandate.verified ? copy.verified : copy.pendingKyc}</Pill>
                          <Pill>
                            {mandate.waitingHours.toFixed(1)} {copy.hours} · {copy.waiting}
                          </Pill>
                          <Pill>
                            {mandate.pitchesIn} {mandate.pitchesIn === 1 ? copy.pitchesInOne : copy.pitchesIn}
                          </Pill>
                        </div>
                        <h3 className="mt-3 text-base font-semibold">{loc3(locale, mandate.title)}</h3>
                        <p className="text-xs text-[#736E66]">{mandate.city}</p>
                        <p className="mt-2 text-sm font-semibold" dir="ltr">
                          {formatPrice(mandate.price, mandate.currency, currency, locale, true)}
                        </p>
                        {alreadyPitched || draft.state === 'sent' ? (
                          <p className="mt-3 text-sm font-semibold text-[#1F4D38]">{copy.pitchSent}</p>
                        ) : (
                          <div className="mt-3 grid gap-2">
                            <Field label={copy.pitchCommission}>
                              <input
                                className={inputClass}
                                value={draft.commission}
                                onChange={(e) =>
                                  setDrafts((prev) => ({ ...prev, [mandate.listingId]: { ...draft, commission: e.target.value } }))
                                }
                              />
                            </Field>
                            <Field label={copy.pitchPlan}>
                              <textarea
                                className={`${inputClass} min-h-[72px]`}
                                value={draft.plan}
                                onChange={(e) => setDrafts((prev) => ({ ...prev, [mandate.listingId]: { ...draft, plan: e.target.value } }))}
                              />
                            </Field>
                            {draft.state === 'error' ? <p className="text-xs text-[#9A3412]">{copy.pitchError}</p> : null}
                            {draft.state === 'exists' ? <p className="text-xs text-[#9A3412]">{copy.pitchExists}</p> : null}
                            {draft.state === 'unauthorized' ? <p className="text-xs text-[#9A3412]">{copy.actionUnauthorized}</p> : null}
                            <button
                              type="button"
                              disabled={draft.state === 'sending'}
                              onClick={() => sendPitch(mandate)}
                              className="rounded-full bg-[#111111] px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
                            >
                              {copy.pitchSend}
                            </button>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              </>
            )}
          </Panel>
        )}

        {section === 'split' || (preview && section === 'today') ? (
          <Panel>
            <h2 className="font-display text-2xl font-semibold">
              {copy.splitTitle.split(' ')[0]} <em className="font-editorial">{copy.splitTitle.split(' ').slice(1).join(' ')}</em>
            </h2>
            <p className="mt-1 text-sm text-[#736E66]">{copy.splitLead}</p>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              <Field label={copy.price}>
                <div className="flex gap-2">
                  <input className={inputClass} type="number" value={price} onChange={(e) => setPrice(Number(e.target.value) || 0)} />
                  <select
                    className={inputClass}
                    value={priceCurrency}
                    onChange={(e) => setPriceCurrency(e.target.value as 'MAD' | 'AED')}
                  >
                    <option value="MAD">MAD</option>
                    <option value="AED">AED</option>
                  </select>
                </div>
              </Field>
              <Field label={`${copy.rate}: ${rate}`}>
                <input type="range" min={1.5} max={3} step={0.1} value={rate} onChange={(e) => setRate(Number(e.target.value))} className="w-full accent-[#111111]" />
              </Field>
              <Field label={`${copy.keepTivela}: ${formatPct(keepTivela * 100, locale, 0)}`}>
                <input type="range" min={0.85} max={0.9} step={0.01} value={keepTivela} onChange={(e) => setKeepTivela(Number(e.target.value))} className="w-full accent-[#111111]" />
              </Field>
              <Field label={`${copy.keepAgency}: ${formatPct(keepAgency * 100, locale, 0)}`}>
                <input type="range" min={0.4} max={0.5} step={0.01} value={keepAgency} onChange={(e) => setKeepAgency(Number(e.target.value))} className="w-full accent-[#111111]" />
              </Field>
              <Field label={`${copy.cobroker}: ${formatPct(cobroker * 100, locale, 0)}`}>
                <input type="range" min={0} max={0.3} step={0.05} value={cobroker} onChange={(e) => setCobroker(Number(e.target.value))} className="w-full accent-[#111111]" />
              </Field>
              <Field label={`${copy.monthlyNet}: ${closes}`}>
                <input type="range" min={1} max={6} value={closes} onChange={(e) => setCloses(Number(e.target.value))} className="w-full accent-[#111111]" />
              </Field>
            </div>
            <dl className="mt-4 space-y-2 text-sm">
              <Row label={copy.gross} value={formatDesk(gross, priceCurrency, currency, locale)} />
              <Row label={copy.traditionalNet} value={formatDesk(trad, priceCurrency, currency, locale)} />
              <Row label={copy.tivelaNet} value={formatDesk(tivela, priceCurrency, currency, locale)} />
              <Row label={copy.uplift} value={formatDesk(tivela - trad, priceCurrency, currency, locale)} />
              <Row label={copy.monthlyNet} value={formatDesk(monthly, 'MAD', currency, locale)} />
            </dl>
            <p className="mt-3 text-xs text-[#736E66]">{copy.splitHint}</p>
            <p className="mt-1 text-xs text-[#736E66]">{copy.monthlyHint}</p>
          </Panel>
        ) : null}

        {section === 'match' || (preview && section === 'today') ? (
          <Panel>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-semibold">
                  {copy.matchTitle.split(' ')[0]} <em className="font-editorial">{copy.matchTitle.split(' ').slice(1).join(' ')}</em>
                </h2>
                <p className="mt-1 text-sm text-[#736E66]">{copy.matchLead}</p>
              </div>
              <div className="flex gap-2">
                {(['fr', 'en', 'ar'] as const).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setScriptLang(lang)}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold uppercase ${
                      scriptLang === lang ? 'bg-[#111111] text-white' : 'border border-[#E7E3DC]'
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>
            {matches.length === 0 ? (
              <div className="mt-4">
                <GuidedCard
                  eyebrow={copy.previewEyebrow}
                  title={copy.emptyMatchTitle}
                  body={copy.emptyMatchBody}
                  ctaLabel={copy.emptyMatchCta}
                  onCta={() => setSection('radar')}
                />
              </div>
            ) : (
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                {matches.map((match) => (
                  <article key={match.id} className="rounded-2xl border border-[#E7E3DC] p-4">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold" dir="ltr">
                        {match.name}
                      </h3>
                      <Pill tone="emerald">
                        {copy.score} {match.score}
                      </Pill>
                    </div>
                    <p className="mt-1 text-xs text-[#736E66]" dir="ltr">
                      {formatPrice(match.budget, match.currency, currency, locale, true)}
                    </p>
                    <p className="mt-2 text-sm">{loc3(locale, match.intent)}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <Pill tone="stone">{copy.masked}</Pill>
                      {match.phoneMasked ? <span className="text-xs text-[#736E66]">{match.phoneMasked}</span> : null}
                    </div>
                    <a
                      href={buyerWhatsappHref(match, scriptLang)}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => markDone('whatsapp')}
                      className="mt-3 inline-flex rounded-full bg-[#111111] px-4 py-2 text-xs font-semibold text-white"
                    >
                      {copy.whatsapp}
                    </a>
                  </article>
                ))}
              </div>
            )}
          </Panel>
        ) : null}

        {preview ? (
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/workspace/agent" className="rounded-full bg-[#111111] px-4 py-2 text-xs font-semibold text-white">
              {copy.openWorkspace}
            </Link>
            <Link href="/signup?role=agent" className="rounded-full border border-[#E7E3DC] bg-white px-4 py-2 text-xs font-semibold">
              {copy.createAccount}
            </Link>
          </div>
        ) : null}
      </div>
    </DeskShell>
  );

  if (preview) return body;

  return (
    <WorkspaceShell
      locale={locale}
      roleLabel={os.agent}
      activeId={section}
      notices={
        matches.length > 0
          ? [{ id: 'leads', title: copy.navMatch, body: String(matches.length) }]
          : radarAll.length > 0
            ? [{ id: 'radar', title: copy.navRadar, body: String(radarAll.length) }]
            : []
      }
      nav={[
        { id: 'today', label: copy.navToday, onSelect: () => setSection('today') },
        { id: 'radar', label: copy.navRadar, onSelect: () => setSection('radar') },
        { id: 'split', label: copy.navSplit, onSelect: () => setSection('split') },
        { id: 'match', label: copy.navMatch, onSelect: () => setSection('match') }
      ]}
    >
      {body}
    </WorkspaceShell>
  );
}

function AgentClocks({ locale }: { locale: string }) {
  const [label, setLabel] = useState('');
  useEffect(() => {
    const tag = locale === 'ar' ? 'ar-MA' : locale === 'en' ? 'en-GB' : 'fr-MA';
    const tick = () => {
      const casa = new Date().toLocaleString(tag, { timeZone: 'Africa/Casablanca' });
      const dubai = new Date().toLocaleString(locale === 'ar' ? 'ar-AE' : tag, { timeZone: 'Asia/Dubai' });
      setLabel(`${casa} · Casablanca  ·  ${dubai} · Dubai`);
    };
    tick();
    const id = window.setInterval(tick, 30000);
    return () => window.clearInterval(id);
  }, [locale]);
  if (!label) return null;
  return <p className="tivela-os-lead mb-4">{label}</p>;
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-[#E7E3DC] py-2">
      <dt className="text-[#736E66]">{label}</dt>
      <dd className="font-semibold tabular-nums" dir="ltr">
        {value}
      </dd>
    </div>
  );
}

function GuidedCard({
  eyebrow,
  title,
  body,
  ctaLabel,
  ctaHref,
  onCta
}: {
  eyebrow: string;
  title: string;
  body: string;
  ctaLabel: string;
  ctaHref?: string;
  onCta?: () => void;
}) {
  return (
    <div className="rounded-[28px] border border-dashed border-[#E5E1D8] bg-[#FAF9F6] px-6 py-10 text-center md:py-14">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h3 className="mt-3 font-display text-2xl font-semibold tracking-tight md:text-3xl">{title}</h3>
      <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#736E66]">{body}</p>
      {ctaHref ? (
        <Link href={ctaHref} className="mt-6 inline-flex rounded-full bg-[#111111] px-5 py-2.5 text-xs font-semibold text-white">
          {ctaLabel}
        </Link>
      ) : null}
      {onCta ? (
        <button type="button" onClick={onCta} className="mt-6 inline-flex rounded-full bg-[#111111] px-5 py-2.5 text-xs font-semibold text-white">
          {ctaLabel}
        </button>
      ) : null}
    </div>
  );
}
