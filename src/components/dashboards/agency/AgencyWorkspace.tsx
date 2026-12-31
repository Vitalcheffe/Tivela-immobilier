'use client';

import { Suspense, useMemo, useState } from 'react';
import { SupplyDesk } from '@/components/supply/SupplyDesk';
import { CatalogDesk } from '@/components/supply/CatalogDesk';
import { LeadKanban } from '@/components/dashboards/shared/LeadKanban';
import { VisitSlotsDesk } from '@/features/visits/VisitSlotsDesk';
import { KpiBoard } from '@/components/dashboards/shared/KpiBoard';
import { BillingPanel } from '@/components/dashboards/shared/BillingPanel';
import { OnboardingChecklist } from '@/components/dashboards/shared/OnboardingChecklist';
import { Link } from '@/i18n/navigation';
import { AGENCE_PRO_MONTHLY_MAD, getPlan } from '@/lib/pricing';
import {
  authedFetch,
  useWorkspaceLeads,
  useWorkspaceMandates,
  useWorkspacePitches,
  useWorkspaceTeam
} from '@/lib/workspace-api';
import { agencyCopy } from './copy';
import { loc3 } from './locale';
import { formatDesk, formatPct, type DeskCurrency } from './money';
import {
  STAGE_ORDER,
  agencyWhatsappHref,
  avgWaitingHours,
  filterDeals,
  formatPrice,
  mapApiLeads,
  mapApiMandates,
  mapTeamMembers,
  mandatesWonVsPitched,
  nextBestAction,
  nextStage,
  pitchedListingIds,
  pipelineGross,
  seatUtilization,
  slaBreaches,
  waitingVerifiedMandates,
  weightedPipelineVolume,
  type AgencyDeal,
  type AgencyMarket,
  type AgencyStage,
  type OpenMandate,
  type PitchState,
  type SeatRole
} from './model';
import { CurrencyToggle, DeskShell, Eyebrow, Field, Panel, Pill, inputClass } from './ui';

type Section = 'overview' | 'pipeline' | 'mandates' | 'team' | 'roi';

export function AgencyWorkspace({
  locale,
  variant = 'full'
}: {
  locale: string;
  variant?: 'full' | 'preview';
}) {
  const copy = agencyCopy(locale);
  const preview = variant === 'preview';
  const [section, setSection] = useState<Section>('overview');
  const [currency, setCurrency] = useState<DeskCurrency>('MAD');
  const [market, setMarket] = useState<AgencyMarket>('all');
  const [stageOverrides, setStageOverrides] = useState<Record<string, AgencyStage>>({});
  const [invite, setInvite] = useState({ name: '', email: '', role: 'agent' as SeatRole });
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [inviteBusy, setInviteBusy] = useState(false);
  const [pitchDraft, setPitchDraft] = useState<Record<string, { commission: string; days: string; plan: string; state: PitchState }>>({});
  const [roiHours, setRoiHours] = useState(9);
  const [roiPitched, setRoiPitched] = useState(10);
  const [calcSeats, setCalcSeats] = useState(5);
  const [calcDeals, setCalcDeals] = useState(3);
  const [calcTicket, setCalcTicket] = useState(8_000_000);
  const [calcRate, setCalcRate] = useState(2.5);

  const team = useWorkspaceTeam();
  const leadsState = useWorkspaceLeads();
  const mandatesState = useWorkspaceMandates();
  const pitchesState = useWorkspacePitches();

  const seats = useMemo(() => mapTeamMembers(team.data), [team.data]);
  const maxSeats = team.meta?.maxSeats ?? 0;
  const deals = useMemo(
    () => mapApiLeads(leadsState.data).map((deal) => (stageOverrides[deal.id] ? { ...deal, stage: stageOverrides[deal.id] } : deal)),
    [leadsState.data, stageOverrides]
  );
  const openMandates = useMemo(() => mapApiMandates(mandatesState.data), [mandatesState.data]);
  const pitchedIds = useMemo(() => pitchedListingIds(pitchesState.data), [pitchesState.data]);

  const authState =
    team.auth === 'authenticated' || leadsState.auth === 'authenticated'
      ? 'authenticated'
      : team.auth === 'checking' || leadsState.auth === 'checking'
        ? 'checking'
        : 'signed-out';

  const visible = useMemo(() => filterDeals(deals, market), [deals, market]);
  const nba = nextBestAction(visible, openMandates, pitchedIds);
  const usedSeats = seats.filter((s) => s.active).length;
  const util = seatUtilization(usedSeats, maxSeats);
  const breaches = slaBreaches(visible);
  const waiting = avgWaitingHours(visible);
  const win = mandatesWonVsPitched(pitchesState.data);
  const weighted = weightedPipelineVolume(visible, currency);
  const gross = pipelineGross(visible, currency);

  function move(id: string, stage: AgencyStage) {
    setStageOverrides((prev) => ({ ...prev, [id]: stage }));
  }

  function advance(id: string) {
    const deal = deals.find((d) => d.id === id);
    if (!deal) return;
    const nxt = nextStage(deal.stage);
    if (nxt) move(id, nxt);
  }

  async function inviteSeat() {
    setInviteError(null);
    if (!invite.email.trim()) {
      setInviteError(copy.inviteFailed);
      return;
    }
    setInviteBusy(true);
    const res = await authedFetch('/api/workspace/team', {
      method: 'POST',
      body: JSON.stringify({ email: invite.email.trim(), seat_role: invite.role })
    });
    setInviteBusy(false);
    if (!res) {
      setInviteError(copy.inviteFailed);
      return;
    }
    if (res.status === 401 || res.status === 403) {
      setInviteError(copy.actionUnauthorized);
      return;
    }
    if (res.status === 409) {
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      setInviteError(body.error === 'max_seats_reached' ? copy.seatsFull : copy.inviteExists);
      return;
    }
    if (!res.ok) {
      setInviteError(copy.inviteFailed);
      return;
    }
    setInvite({ name: '', email: '', role: 'agent' });
    team.refetch?.();
  }

  async function sendPitch(mandate: OpenMandate) {
    const draft = pitchDraft[mandate.listingId] ?? { commission: '2.2', days: '90', plan: '', state: 'idle' as PitchState };
    const commission = Number(draft.commission);
    if (!Number.isFinite(commission) || commission <= 0 || commission > 15 || draft.plan.trim().length < 8) {
      setPitchDraft((prev) => ({ ...prev, [mandate.listingId]: { ...draft, state: 'error' } }));
      return;
    }
    setPitchDraft((prev) => ({ ...prev, [mandate.listingId]: { ...draft, state: 'sending' } }));
    const res = await authedFetch('/api/workspace/pitches', {
      method: 'POST',
      body: JSON.stringify({
        listing_id: mandate.listingId,
        seller_id: mandate.sellerId,
        commission_pct: commission,
        exclusivity_days: Number(draft.days) || 90,
        pitch_message: draft.plan.trim(),
        marketing_plan_json: { plan: draft.plan.trim() }
      })
    });
    if (!res) {
      setPitchDraft((prev) => ({ ...prev, [mandate.listingId]: { ...draft, state: 'error' } }));
      return;
    }
    if (res.status === 401 || res.status === 403) {
      setPitchDraft((prev) => ({ ...prev, [mandate.listingId]: { ...draft, state: 'unauthorized' } }));
      return;
    }
    if (res.status === 409 || res.status === 404) {
      setPitchDraft((prev) => ({ ...prev, [mandate.listingId]: { ...draft, state: 'exists' } }));
      return;
    }
    if (!res.ok) {
      setPitchDraft((prev) => ({ ...prev, [mandate.listingId]: { ...draft, state: 'error' } }));
      return;
    }
    setPitchDraft((prev) => ({ ...prev, [mandate.listingId]: { ...draft, state: 'sent' } }));
    mandatesState.refetch?.();
    pitchesState.refetch?.();
  }

  const nbaText = !nba
    ? copy.nbaEmpty
    : nba.kind === 'mandates'
      ? `${nba.count} ${copy.nbaMandates}`
      : nba.kind === 'sla'
        ? `${nba.count} ${copy.nbaSla}`
        : nba.kind === 'visit'
          ? `${nba.count} ${copy.nbaVisit}`
          : `${nba.count} ${copy.nbaClosing}`;

  const targetRate = roiHours <= 4 ? 0.34 : Math.max(0.12, 0.34 - (roiHours - 4) * 0.025);
  const extraMandates = Math.max(0, Math.round(roiPitched * (0.34 - targetRate)));
  const recovered = Math.max(0, roiHours - 4) * roiPitched;

  const plan = calcSeats <= 5 ? getPlan('agence_pro') : getPlan('agence_elite');
  const planCost = plan.monthlyMad ?? AGENCE_PRO_MONTHLY_MAD;
  const grossMonth = calcDeals * calcTicket * (calcRate / 100);

  const nav: { id: Section; label: string }[] = [
    { id: 'overview', label: copy.navOverview },
    { id: 'pipeline', label: copy.navPipeline },
    { id: 'mandates', label: copy.navMandates },
    { id: 'team', label: copy.navTeam },
    { id: 'roi', label: copy.navRoi }
  ];

  return (
    <DeskShell preview={preview}>
      <div className={preview ? 'p-3 md:p-4' : 'mx-auto max-w-[92rem] px-4 py-6 md:px-6 md:py-8'}>
        {!preview ? (
          <>
            <Suspense fallback={null}>
              <CatalogDesk locale={locale} />
            </Suspense>
            <SupplyDesk locale={locale} mode="listing" />
            <KpiBoard locale={locale} />
            <BillingPanel locale={locale} />
          </>
        ) : null}
        {!preview ? (
          <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <Eyebrow>{copy.workspaceEyebrow}</Eyebrow>
              <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight md:text-4xl">
                {copy.workspaceTitle.split(' ')[0]}{' '}
                <em className="font-editorial">{copy.workspaceTitle.split(' ').slice(1).join(' ')}</em>
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-[#736E66]">{copy.workspaceLead}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <CurrencyToggle value={currency} onChange={setCurrency} />
              <Link href="/pour-agences" className="inline-flex min-h-11 items-center rounded-full border border-[#E7E3DC] bg-white px-4 text-xs font-semibold">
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

        <p className="mb-4 rounded-2xl border border-[#E7E3DC] bg-white px-4 py-3 text-xs text-[#736E66]">
          {authState === 'authenticated' ? copy.connectedBanner : copy.signedOutBanner}
        </p>

        {!preview ? <div className="mb-6"><OnboardingChecklist locale={locale} /></div> : null}

        <LeadKanban locale={locale} />
        <VisitSlotsDesk locale={locale} preview={variant === 'preview'} />

        <div className="mb-4 flex flex-wrap gap-2">
          {nav.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSection(item.id)}
              className={`inline-flex min-h-11 items-center rounded-full px-4 text-xs font-semibold ${
                section === item.id ? 'bg-[#111111] text-white' : 'border border-[#E7E3DC] bg-white text-[#111111]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <Panel className="mb-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <Eyebrow>{copy.nbaEyebrow}</Eyebrow>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#111111]">{nbaText}</p>
            </div>
            {nba ? (
              <button
                type="button"
                onClick={() => setSection(nba.kind === 'mandates' ? 'mandates' : 'pipeline')}
                className="rounded-full bg-[#111111] px-4 py-2 text-xs font-semibold text-white"
              >
                {copy.nbaCta}
              </button>
            ) : (
              <Link href="/signup?role=agency" className="rounded-full bg-[#111111] px-4 py-2 text-xs font-semibold text-white">
                {copy.signInCta}
              </Link>
            )}
          </div>
        </Panel>

        {section === 'overview' && (
          <div className="mb-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            <Kpi
              label={copy.kpiWeighted}
              value={formatDesk(weighted, currency, currency, locale, undefined, true)}
              hint={`${copy.kpiWeightedHint} ${formatDesk(gross, currency, currency, locale, undefined, true)}`}
            />
            <Kpi
              label={copy.kpiSeats}
              value={`${util.used} / ${util.max}`}
              hint={`${copy.kpiSeatsHint} ${formatPct(util.ratio * 100, locale, 0)}.`}
            />
            <Kpi
              label={copy.kpiSla}
              value={`${breaches.length} / ${visible.length}`}
              hint={`${copy.kpiSlaHint} ${copy.hours}: ${waiting.toFixed(1)}.`}
            />
            <Kpi
              label={copy.kpiWin}
              value={`${win.won} / ${win.pitched}`}
              hint={`${copy.kpiWinHint} ${formatPct(win.rate * 100, locale)}.`}
            />
          </div>
        )}

        {(section === 'overview' || section === 'pipeline') && (
          <Panel className="mb-4 overflow-hidden">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-semibold">
                  {copy.pipelineTitle.split(' ')[0]} <em className="font-editorial">{copy.pipelineTitle.split(' ').slice(1).join(' ')}</em>
                </h2>
                <p className="mt-1 text-sm text-[#736E66]">{copy.pipelineLead}</p>
              </div>
              <div className="flex gap-2">
                {(['all', 'MA', 'AE'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMarket(m)}
                    className={`inline-flex min-h-11 items-center rounded-full px-3 text-xs font-semibold ${market === m ? 'bg-[#111111] text-white' : 'bg-[#E7E3DC]'}`}
                  >
                    {m === 'all' ? copy.marketAll : m === 'MA' ? copy.marketMa : copy.marketAe}
                  </button>
                ))}
              </div>
            </div>
            {visible.length === 0 ? (
              <GuidedCard
                eyebrow={copy.previewEyebrow}
                title={copy.emptyPipelineTitle}
                body={copy.emptyPipelineBody}
                ctaLabel={copy.emptyPipelineCta}
                ctaHref="/vendre-express"
              />
            ) : (
              <div className="grid auto-cols-[260px] grid-flow-col gap-3 overflow-x-auto pb-2">
                {STAGE_ORDER.map((stage) => {
                  const items = visible.filter((d) => d.stage === stage);
                  return (
                    <section key={stage} className="flex min-h-[360px] flex-col rounded-2xl border border-[#E7E3DC] bg-[#FAF9F6] p-3">
                      <div className="mb-3 flex items-center justify-between gap-2">
                        <h3 className="text-sm font-semibold">{copy.stages[stage]}</h3>
                        <Pill tone="slate">{items.length}</Pill>
                      </div>
                      <div className="flex flex-1 flex-col gap-2">
                        {items.length === 0 ? <p className="text-xs text-[#736E66]">{copy.emptyColumn}</p> : null}
                        {items.map((deal) => (
                          <PipelineCard key={deal.id} deal={deal} copy={copy} locale={locale} currency={currency} onAdvance={advance} />
                        ))}
                      </div>
                    </section>
                  );
                })}
              </div>
            )}
          </Panel>
        )}

        {section === 'mandates' ? (
          <Panel className="mb-4">
            <h2 className="font-display text-2xl font-semibold">
              {copy.mandatesTitle.split(' ')[0]} <em className="font-editorial">{copy.mandatesTitle.split(' ').slice(1).join(' ')}</em>
            </h2>
            <p className="mt-1 text-sm text-[#736E66]">{copy.mandatesLead}</p>
            {openMandates.length === 0 ? (
              <div className="mt-4">
                <GuidedCard
                  eyebrow={copy.previewEyebrow}
                  title={copy.emptyMandatesTitle}
                  body={copy.emptyMandatesBody}
                  ctaLabel={copy.emptyMandatesCta}
                  ctaHref="/vendre-express"
                />
              </div>
            ) : (
              <div className="mt-4 grid gap-4 lg:grid-cols-2">
                {openMandates.map((mandate) => {
                  const alreadyPitched = pitchedIds.has(mandate.listingId);
                  const draft = pitchDraft[mandate.listingId] ?? { commission: '2.2', days: '90', plan: '', state: 'idle' as PitchState };
                  return (
                    <article key={mandate.id} className="rounded-2xl border border-[#E7E3DC] p-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <Pill tone={mandate.verified ? 'emerald' : 'stone'}>{mandate.verified ? copy.verified : copy.pendingKyc}</Pill>
                        <Pill>
                          {mandate.waitingHours.toFixed(1)} {copy.hours} · {copy.waiting}
                        </Pill>
                      </div>
                      <h3 className="mt-3 text-base font-semibold">{loc3(locale, mandate.title)}</h3>
                      <p className="text-xs text-[#736E66]">
                        {mandate.city}
                        {mandate.country ? ` · ${mandate.country}` : ''} · {mandate.pitchesIn}{' '}
                        {mandate.pitchesIn === 1 ? copy.pitchesInOne : copy.pitchesIn}
                      </p>
                      <p className="mt-2 text-sm font-semibold" dir="ltr">
                        {formatPrice(mandate.price, mandate.currency, currency, locale, true)}
                      </p>
                      {alreadyPitched || draft.state === 'sent' ? (
                        <p className="mt-3 text-sm font-semibold text-[#1F4D38]">{copy.pitchSent}</p>
                      ) : (
                        <div className="mt-3 grid gap-2">
                          <div className="grid grid-cols-2 gap-2">
                            <Field label={copy.pitchCommission}>
                              <input
                                className={inputClass}
                                value={draft.commission}
                                onChange={(e) =>
                                  setPitchDraft((prev) => ({ ...prev, [mandate.listingId]: { ...draft, commission: e.target.value } }))
                                }
                              />
                            </Field>
                            <Field label={copy.pitchExclusive}>
                              <input
                                className={inputClass}
                                value={draft.days}
                                onChange={(e) => setPitchDraft((prev) => ({ ...prev, [mandate.listingId]: { ...draft, days: e.target.value } }))}
                              />
                            </Field>
                          </div>
                          <Field label={copy.pitchPlan}>
                            <textarea
                              className={`${inputClass} min-h-[84px]`}
                              value={draft.plan}
                              onChange={(e) => setPitchDraft((prev) => ({ ...prev, [mandate.listingId]: { ...draft, plan: e.target.value } }))}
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
            )}
          </Panel>
        ) : null}

        {section === 'team' ? (
          <Panel>
            <h2 className="font-display text-2xl font-semibold">
              {copy.teamTitle.split(' ')[0]} <em className="font-editorial">{copy.teamTitle.split(' ').slice(1).join(' ')}</em>
            </h2>
            <p className="mt-1 text-sm text-[#736E66]">{copy.teamLead}</p>
            {seats.length === 0 ? (
              <div className="mt-4">
                <GuidedCard
                  eyebrow={copy.previewEyebrow}
                  title={copy.emptyTeamTitle}
                  body={copy.emptyTeamBody}
                  ctaLabel={copy.createAccount}
                  ctaHref="/signup?role=agency"
                />
              </div>
            ) : (
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                <DistributionPanel copy={copy} leadsState={leadsState} />
                {seats.map((seat) => (
                  <div key={seat.id} className="rounded-2xl border border-[#E7E3DC] px-4 py-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold">{seat.name}</p>
                        <p className="truncate text-xs text-[#736E66]">{seat.email}</p>
                      </div>
                      <Pill tone="slate">{copy.roles[seat.role]}</Pill>
                    </div>
                    {seat.stats && seat.stats.totalLeads > 0 ? (
                      <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] tabular-nums text-[#736E66]">
                        <span>
                          <b className="text-[#111111]">{seat.stats.openLeads}</b> {copy.seatStats.open}
                        </span>
                        {seat.stats.medianResponseHours != null ? (
                          <span>
                            {copy.seatStats.reply} <b className="text-[#111111]">{Math.round(seat.stats.medianResponseHours)}{copy.hours}</b>
                          </span>
                        ) : null}
                        {seat.stats.conversionPct != null ? (
                          <span>
                            {copy.seatStats.conv} <b className="text-[#111111]">{seat.stats.conversionPct}%</b>
                          </span>
                        ) : null}
                        {seat.stats.overdueCount > 0 ? (
                          <span className="font-semibold text-[#9C3D2E]">
                            {seat.stats.overdueCount} {copy.seatStats.overdue}
                          </span>
                        ) : null}
                      </p>
                    ) : (
                      <p className="mt-2 text-[11px] text-[#A8A29A]">{copy.seatStats.noData}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
            {maxSeats > 0 && usedSeats >= maxSeats ? (
              <div className="mt-4 rounded-2xl bg-[#E7E3DC] px-4 py-3 text-sm">
                {copy.seatsFull}{' '}
                <Link href="/tarifs" className="font-semibold underline">
                  {copy.upgrade}
                </Link>
              </div>
            ) : (
              <div className="mt-4 grid gap-3 md:grid-cols-4">
                <Field label={copy.inviteName}>
                  <input className={inputClass} value={invite.name} onChange={(e) => setInvite({ ...invite, name: e.target.value })} />
                </Field>
                <Field label={copy.inviteEmail}>
                  <input className={inputClass} value={invite.email} onChange={(e) => setInvite({ ...invite, email: e.target.value })} />
                </Field>
                <Field label={copy.inviteRole}>
                  <select
                    className={inputClass}
                    value={invite.role}
                    onChange={(e) => setInvite({ ...invite, role: e.target.value as SeatRole })}
                  >
                    {(['manager', 'agent', 'assistant'] as const).map((role) => (
                      <option key={role} value={role}>
                        {copy.roles[role]}
                      </option>
                    ))}
                  </select>
                </Field>
                <div className="flex items-end">
                  <button
                    type="button"
                    disabled={inviteBusy}
                    onClick={inviteSeat}
                    className="w-full rounded-full bg-[#111111] px-4 py-3 text-sm font-semibold text-white disabled:opacity-60"
                  >
                    {copy.invite}
                  </button>
                </div>
              </div>
            )}
            {inviteError ? <p className="mt-3 text-sm text-[#9A3412]">{inviteError}</p> : null}
          </Panel>
        ) : null}

        {section === 'roi' || (preview && section === 'overview') ? (
          <div className="grid gap-4 lg:grid-cols-2">
            <Panel>
              <h2 className="font-display text-2xl font-semibold">
                {copy.calcTitle.split(' ')[0]} <em className="font-editorial">{copy.calcTitle.split(' ').slice(1).join(' ')}</em>
              </h2>
              <p className="mt-1 text-sm text-[#736E66]">{copy.calcLead}</p>
              <div className="mt-4 grid gap-3">
                <Field label={`${copy.calcSeats}: ${calcSeats}`}>
                  <input type="range" min={1} max={15} value={calcSeats} onChange={(e) => setCalcSeats(Number(e.target.value))} className="w-full accent-[#111111]" />
                </Field>
                <Field label={`${copy.calcDeals}: ${calcDeals}`}>
                  <input type="range" min={1} max={12} value={calcDeals} onChange={(e) => setCalcDeals(Number(e.target.value))} className="w-full accent-[#111111]" />
                </Field>
                <Field label={copy.calcTicket}>
                  <input className={inputClass} type="number" value={calcTicket} onChange={(e) => setCalcTicket(Number(e.target.value) || 0)} />
                </Field>
                <Field label={copy.calcCommission}>
                  <input className={inputClass} type="number" step="0.1" value={calcRate} onChange={(e) => setCalcRate(Number(e.target.value) || 0)} />
                </Field>
              </div>
              <dl className="mt-4 space-y-2 text-sm">
                <Row label={copy.calcPlan} value={calcSeats <= 5 ? copy.planPro : copy.planElite} />
                <Row label={copy.calcRevenue} value={formatDesk(grossMonth, 'MAD', currency, locale)} />
                <Row label={copy.calcCost} value={formatDesk(planCost, 'MAD', currency, locale)} />
                <Row label={copy.calcNet} value={formatDesk(grossMonth - planCost, 'MAD', currency, locale)} />
              </dl>
              <p className="mt-3 text-xs text-[#736E66]">{copy.calcHint}</p>
            </Panel>
            <Panel>
              <h2 className="font-display text-2xl font-semibold">
                {copy.roiTitle.split(' ')[0]} <em className="font-editorial">{copy.roiTitle.split(' ').slice(1).join(' ')}</em>
              </h2>
              <p className="mt-1 text-sm text-[#736E66]">{copy.roiLead}</p>
              <div className="mt-4 grid gap-3">
                <Field label={`${copy.roiResponse}: ${roiHours}`}>
                  <input type="range" min={1} max={24} value={roiHours} onChange={(e) => setRoiHours(Number(e.target.value))} className="w-full accent-[#111111]" />
                </Field>
                <Field label={`${copy.roiClose}: ${roiPitched}`}>
                  <input type="range" min={2} max={30} value={roiPitched} onChange={(e) => setRoiPitched(Number(e.target.value))} className="w-full accent-[#111111]" />
                </Field>
              </div>
              <dl className="mt-4 space-y-2 text-sm">
                <Row label={copy.roiHours} value={recovered.toFixed(0)} />
                <Row label={copy.roiExtra} value={String(extraMandates)} />
                <Row label={copy.roiRate} value={formatPct(targetRate * 100, locale)} />
              </dl>
              <p className="mt-3 text-xs text-[#736E66]">{copy.roiHint}</p>
            </Panel>
          </div>
        ) : null}

        {preview ? (
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/workspace/agence" className="rounded-full bg-[#111111] px-4 py-2 text-xs font-semibold text-white">
              {copy.openWorkspace}
            </Link>
            <Link href="/signup?role=agency" className="inline-flex min-h-11 items-center rounded-full border border-[#E7E3DC] bg-white px-4 text-xs font-semibold">
              {copy.createAccount}
            </Link>
          </div>
        ) : null}
      </div>
    </DeskShell>
  );
}

function PipelineCard({
  deal,
  copy,
  locale,
  currency,
  onAdvance
}: {
  deal: AgencyDeal;
  copy: ReturnType<typeof agencyCopy>;
  locale: string;
  currency: DeskCurrency;
  onAdvance: (id: string) => void;
}) {
  return (
    <article className="rounded-2xl border border-[#E7E3DC] bg-white p-3">
      <p className="text-[11px] font-semibold text-[#736E66]" dir="ltr">
        {deal.id.slice(0, 8)}
      </p>
      <p className="mt-1 text-sm font-semibold">{loc3(locale, deal.title)}</p>
      <p className="text-xs text-[#736E66]">{deal.zone ?? '—'}</p>
      <p className="mt-2 text-sm font-semibold tabular-nums" dir="ltr">
        {formatPrice(deal.price, deal.currency, currency, locale, true)}
      </p>
      <p className="mt-1 text-[11px] text-[#736E66]">
        {deal.waitingHours.toFixed(1)} {copy.hours} · {loc3(locale, deal.nextAction)}
      </p>
      <div className="mt-2 flex flex-wrap gap-1">
        <Pill tone="stone">{copy.masked}</Pill>
        {deal.buyerName ? <Pill tone="slate">{deal.buyerName}</Pill> : null}
        {deal.buyerMasked ? <Pill>{deal.buyerMasked}</Pill> : null}
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        {nextStage(deal.stage) ? (
          <button
            type="button"
            onClick={() => onAdvance(deal.id)}
            className="rounded-full bg-[#111111] px-3 py-1.5 text-[11px] font-semibold text-white"
          >
            {copy.advance}
          </button>
        ) : null}
        <a
          href={agencyWhatsappHref(deal, locale)}
          target="_blank"
          rel="noreferrer"
          className="rounded-full border border-[#E7E3DC] px-3 py-1.5 text-[11px] font-semibold"
        >
          {copy.whatsapp}
        </a>
      </div>
    </article>
  );
}

function Kpi({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <Panel>
      <Eyebrow>{label}</Eyebrow>
      <p className="mt-2 font-display text-2xl font-semibold tabular-nums" dir="ltr">
        {value}
      </p>
      <p className="mt-2 text-[11px] leading-relaxed text-[#736E66]">{hint}</p>
    </Panel>
  );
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
  ctaHref
}: {
  eyebrow: string;
  title: string;
  body: string;
  ctaLabel: string;
  ctaHref: string;
}) {
  return (
    <div className="rounded-[28px] border border-dashed border-[#E5E1D8] bg-[#FAF9F6] px-6 py-10 text-center md:py-14">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h3 className="mt-3 font-display text-2xl font-semibold tracking-tight md:text-3xl">{title}</h3>
      <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#736E66]">{body}</p>
      <Link
        href={ctaHref}
        className="mt-6 inline-flex min-h-11 items-center rounded-full bg-[#111111] px-5 text-xs font-semibold text-white"
      >
        {ctaLabel}
      </Link>
    </div>
  );
}

/* Panneau de répartition : les leads de l'agence sans porteur, et le
 * bouton qui les distribue aux agents actifs selon la charge. */
function DistributionPanel({
  copy,
  leadsState
}: {
  copy: ReturnType<typeof agencyCopy>;
  leadsState: { data: import('@/lib/workspace-api').WorkspaceLead[]; refetch?: () => void };
}) {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);
  const openStatuses = ['new', 'contacted', 'qualified', 'visit', 'offer'];
  const unassigned = leadsState.data.filter(
    (lead) => !lead.assignedUserId && openStatuses.includes(lead.status)
  );

  async function distribute() {
    if (busy) return;
    setBusy(true);
    setFailed(false);
    const res = await authedFetch('/api/workspace/leads/distribute', { method: 'POST' });
    if (res && res.ok) {
      const body = (await res.json().catch(() => ({}))) as { assigned?: number };
      setResult(body.assigned ?? 0);
      leadsState.refetch?.();
    } else {
      setFailed(true);
    }
    setBusy(false);
  }

  return (
    <div className="rounded-2xl border border-[#E7E3DC] bg-[#FAF9F6] px-4 py-4 md:col-span-2">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#736E66]">{copy.distributeTitle}</p>
      <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-[#736E66]">{copy.distributeHint}</p>
      {failed ? (
        <p className="mt-2 text-xs font-semibold text-[#9C3D2E]">{copy.distributeFailed}</p>
      ) : unassigned.length === 0 ? (
        <p className="mt-2 text-xs font-semibold text-[#2A7A4F]">{copy.distributeEmpty}</p>
      ) : (
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <span className="text-sm font-semibold tabular-nums">
            {unassigned.length}
          </span>
          <button
            type="button"
            onClick={() => void distribute()}
            disabled={busy}
            className="min-h-11 rounded-full bg-[#111111] px-5 text-sm font-semibold text-white disabled:opacity-40"
          >
            {busy ? '…' : copy.distributeCta}
          </button>
          {result != null ? (
            <span className="text-xs font-semibold text-[#2A7A4F]">
              {result} {copy.distributeDone}
            </span>
          ) : null}
        </div>
      )}
    </div>
  );
}
