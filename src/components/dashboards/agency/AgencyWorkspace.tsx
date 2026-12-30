'use client';

import { useEffect, useMemo, useState, type Dispatch, type SetStateAction } from 'react';
import { Link } from '@/i18n/navigation';
import { AGENCE_PRO_MONTHLY_MAD, getPlan } from '@/lib/pricing';
import { agencyCopy } from './copy';
import { loc3 } from './locale';
import { formatDesk, formatPct, type DeskCurrency } from './money';
import {
  DEMO_DEALS,
  DEMO_MAX_SEATS,
  DEMO_SEATS,
  HISTORIC_PITCHED,
  HISTORIC_WON,
  OPEN_MANDATES,
  STAGE_ORDER,
  agencyWhatsappHref,
  avgResponseSla,
  filterDeals,
  mandatesWonVsPitched,
  mapApiSeats,
  nextBestAction,
  nextStage,
  pipelineGross,
  remapDealsToSeats,
  seatUtilization,
  weightedPipelineVolume,
  type AgencyDeal,
  type AgencyMarket,
  type AgencySeat,
  type AgencyStage,
  type OpenMandate,
  type PitchState,
  type SeatRole,
  type SubmittedPitch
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
  const [deals, setDeals] = useState<AgencyDeal[]>(DEMO_DEALS);
  const [seats, setSeats] = useState<AgencySeat[]>(DEMO_SEATS);
  const [maxSeats, setMaxSeats] = useState(DEMO_MAX_SEATS);
  const [source, setSource] = useState<'demo' | 'api'>('demo');
  const [pitches, setPitches] = useState<SubmittedPitch[]>([]);
  const [over, setOver] = useState<AgencyStage | null>(null);
  const [invite, setInvite] = useState({ name: '', email: '', role: 'agent' as SeatRole });
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [pitchDraft, setPitchDraft] = useState<Record<string, { commission: string; days: string; plan: string; state: PitchState }>>({});
  const [roiHours, setRoiHours] = useState(9);
  const [roiPitched, setRoiPitched] = useState(10);
  const [calcSeats, setCalcSeats] = useState(5);
  const [calcDeals, setCalcDeals] = useState(3);
  const [calcTicket, setCalcTicket] = useState(8_000_000);
  const [calcRate, setCalcRate] = useState(2.5);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/workspace/team', { headers: { Accept: 'application/json' } })
      .then(async (res) => {
        if (!res.ok) return null;
        return res.json();
      })
      .then((payload) => {
        if (cancelled) return;
        const mapped = mapApiSeats(payload);
        if (mapped) {
          setSeats(mapped.seats);
          setMaxSeats(mapped.maxSeats);
          setSource('api');
          setDeals((prev) => remapDealsToSeats(prev, mapped.seats));
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  const visible = useMemo(() => filterDeals(deals, market), [deals, market]);
  const pitchedIds = useMemo(() => new Set(pitches.map((p) => p.listingId)), [pitches]);
  const nba = nextBestAction(visible, OPEN_MANDATES, pitchedIds);
  const usedSeats = seats.filter((s) => s.active).length;
  const util = seatUtilization(usedSeats, maxSeats);
  const sla = avgResponseSla(visible);
  const win = mandatesWonVsPitched(HISTORIC_WON, HISTORIC_PITCHED + pitches.length);
  const weighted = weightedPipelineVolume(visible, currency);
  const gross = pipelineGross(visible, currency);

  function move(id: string, stage: AgencyStage) {
    setDeals((prev) => prev.map((d) => (d.id === id ? { ...d, stage, waitingHours: 0.4 } : d)));
  }

  function advance(id: string) {
    setDeals((prev) =>
      prev.map((d) => {
        if (d.id !== id) return d;
        const nxt = nextStage(d.stage);
        return nxt ? { ...d, stage: nxt, waitingHours: 0.4 } : d;
      })
    );
  }

  function assign(id: string, assignedId: string) {
    setDeals((prev) => prev.map((d) => (d.id === id ? { ...d, assignedId } : d)));
  }

  async function inviteSeat() {
    setInviteError(null);
    if (usedSeats >= maxSeats) {
      setInviteError(copy.seatsFull);
      return;
    }
    if (!invite.email.trim()) {
      setInviteError(copy.inviteFailed);
      return;
    }
    const name = invite.name.trim() || invite.email.split('@')[0] || 'Seat';
    const initials = name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? '')
      .join('');
    if (seats.some((s) => s.email.toLowerCase() === invite.email.trim().toLowerCase())) {
      setInviteError(copy.inviteExists);
      return;
    }
    if (source === 'api') {
      try {
        const res = await fetch('/api/workspace/team', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ email: invite.email.trim(), seat_role: invite.role })
        });
        if (res.status === 409) {
          const body = (await res.json().catch(() => ({}))) as { error?: string };
          setInviteError(body.error === 'max_seats_reached' ? copy.seatsFull : copy.inviteExists);
          return;
        }
        if (!res.ok && res.status !== 401) {
          setInviteError(copy.inviteFailed);
          return;
        }
      } catch {
        /* demo fallback below */
      }
    }
    setSeats((prev) => [
      ...prev,
      {
        id: `T-${Date.now()}`,
        name,
        initials: initials || 'NV',
        email: invite.email.trim(),
        role: invite.role,
        market: 'both',
        active: true
      }
    ]);
    setInvite({ name: '', email: '', role: 'agent' });
  }

  async function sendPitch(mandate: OpenMandate) {
    const draft = pitchDraft[mandate.listingId] ?? { commission: '2.2', days: '90', plan: '', state: 'idle' as PitchState };
    const commission = Number(draft.commission);
    if (!Number.isFinite(commission) || commission <= 0 || commission > 15 || draft.plan.trim().length < 8) {
      setPitchDraft((prev) => ({ ...prev, [mandate.listingId]: { ...draft, state: 'error' } }));
      return;
    }
    setPitchDraft((prev) => ({ ...prev, [mandate.listingId]: { ...draft, state: 'sending' } }));
    let mode: 'api' | 'demo' | 'exists' = 'demo';
    try {
      const res = await fetch('/api/workspace/pitches', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          listing_id: mandate.listingId,
          seller_id: mandate.sellerId,
          commission_pct: commission,
          exclusivity_days: Number(draft.days) || 90,
          pitch_message: draft.plan.trim(),
          marketing_plan_json: { plan: draft.plan.trim(), estimateMid: mandate.estimateMid }
        })
      });
      if (res.ok) mode = 'api';
      else if (res.status === 409) mode = 'exists';
    } catch {
      mode = 'demo';
    }
    if (mode === 'exists') {
      setPitchDraft((prev) => ({ ...prev, [mandate.listingId]: { ...draft, state: 'exists' } }));
      return;
    }
    const recorded: 'api' | 'demo' = mode;
    setPitches((prev) => [
      ...prev,
      {
        listingId: mandate.listingId,
        commissionPct: commission,
        exclusivityDays: Number(draft.days) || 90,
        marketing: draft.plan.trim(),
        at: new Date().toISOString(),
        mode: recorded
      }
    ]);
    setPitchDraft((prev) => ({ ...prev, [mandate.listingId]: { ...draft, state: mode === 'api' ? 'sent' : 'demo' } }));
  }

  const nbaText =
    nba.kind === 'mandates'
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
          <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <Eyebrow>{copy.workspaceEyebrow}</Eyebrow>
              <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight md:text-4xl">
                {copy.workspaceTitle.split(' ').slice(0, -1).join(' ')}{' '}
                <em className="font-editorial">{copy.workspaceTitle.split(' ').slice(-1)}</em>
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-[#736E66]">{copy.workspaceLead}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <CurrencyToggle value={currency} onChange={setCurrency} />
              <Link href="/pour-agences" className="rounded-full border border-[#E7E3DC] bg-white px-4 py-2 text-xs font-semibold">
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
          {source === 'api' ? copy.apiBanner : copy.demoBanner}
        </p>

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
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <Eyebrow>{copy.nbaEyebrow}</Eyebrow>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#111111]">{nbaText}</p>
            </div>
            <button
              type="button"
              onClick={() => setSection(nba.kind === 'mandates' ? 'mandates' : 'pipeline')}
              className="rounded-full bg-[#111111] px-4 py-2 text-xs font-semibold text-white"
            >
              {copy.nbaCta}
            </button>
          </div>
        </Panel>

        {section === 'overview' && (
          <div className="mb-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            <Kpi
              label={copy.kpiWeighted}
              value={formatDesk(weighted, currency, currency, locale, undefined, true)}
              hint={`${copy.kpiWeightedHint} ${formatDesk(gross, currency, currency, locale, undefined, true)} brut.`}
            />
            <Kpi
              label={copy.kpiSeats}
              value={`${util.used} / ${util.max}`}
              hint={`${copy.kpiSeatsHint} ${formatPct(util.ratio * 100, locale, 0)}.`}
            />
            <Kpi label={copy.kpiSla} value={`${sla.toFixed(1)} ${copy.hours}`} hint={copy.kpiSlaHint} />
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
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ${market === m ? 'bg-[#111111] text-white' : 'bg-[#E7E3DC]'}`}
                  >
                    {m === 'all' ? copy.marketAll : m === 'MA' ? copy.marketMa : copy.marketAe}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid auto-cols-[260px] grid-flow-col gap-3 overflow-x-auto pb-2">
              {STAGE_ORDER.map((stage) => {
                const items = visible.filter((d) => d.stage === stage);
                return (
                  <section
                    key={stage}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setOver(stage);
                    }}
                    onDragLeave={() => setOver((cur) => (cur === stage ? null : cur))}
                    onDrop={(e) => {
                      e.preventDefault();
                      const id = e.dataTransfer.getData('text/plain');
                      if (id) move(id, stage);
                      setOver(null);
                    }}
                    className={`flex min-h-[360px] flex-col rounded-2xl border p-3 ${
                      over === stage ? 'border-[#111111] bg-white' : 'border-[#E7E3DC] bg-[#FAF9F6]'
                    }`}
                  >
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold">{copy.stages[stage]}</h3>
                      <Pill tone="slate">{items.length}</Pill>
                    </div>
                    <div className="flex flex-1 flex-col gap-2">
                      {items.length === 0 ? <p className="text-xs text-[#736E66]">{copy.emptyColumn}</p> : null}
                      {items.map((deal) => {
                        const owner = seats.find((s) => s.id === deal.assignedId);
                        return (
                          <article
                            key={deal.id}
                            draggable
                            onDragStart={(e) => e.dataTransfer.setData('text/plain', deal.id)}
                            className="rounded-2xl border border-[#E7E3DC] bg-white p-3"
                          >
                            <p className="text-[11px] font-semibold text-[#736E66]">{deal.id}</p>
                            <p className="mt-1 text-sm font-semibold">{loc3(locale, deal.title)}</p>
                            <p className="text-xs text-[#736E66]">
                              {deal.zone} · {deal.city}
                            </p>
                            <p className="mt-2 text-sm font-semibold tabular-nums" dir="ltr">
                              {formatDesk(deal.price, deal.currency, currency, locale, undefined, true)}
                            </p>
                            <p className="mt-1 text-[11px] text-[#736E66]">{loc3(locale, deal.nextAction)}</p>
                            <div className="mt-2 flex flex-wrap gap-1">
                              <Pill tone={deal.mandateLocked ? 'emerald' : 'stone'}>
                                {deal.mandateLocked ? copy.unlocked : copy.masked}
                              </Pill>
                              <Pill>{deal.mandateLocked ? deal.buyerName : deal.buyerMasked}</Pill>
                            </div>
                            <label className="mt-2 block text-[11px] text-[#736E66]">
                              {copy.assign}
                              <select
                                className="mt-1 w-full rounded-xl border border-[#E7E3DC] bg-[#FAF9F6] px-2 py-1.5 text-xs"
                                value={deal.assignedId}
                                onChange={(e) => assign(deal.id, e.target.value)}
                              >
                                {seats.map((s) => (
                                  <option key={s.id} value={s.id}>
                                    {s.name}
                                  </option>
                                ))}
                              </select>
                            </label>
                            <p className="mt-1 text-[11px] text-[#736E66]">{owner?.initials ?? '—'}</p>
                            <div className="mt-2 flex flex-wrap gap-2">
                              {nextStage(deal.stage) ? (
                                <button
                                  type="button"
                                  onClick={() => advance(deal.id)}
                                  className="rounded-full bg-[#111111] px-3 py-1.5 text-[11px] font-semibold text-white"
                                >
                                  {copy.advance}
                                </button>
                              ) : null}
                              <a
                                href={agencyWhatsappHref(deal, locale, deal.mandateLocked)}
                                target="_blank"
                                rel="noreferrer"
                                className="rounded-full border border-[#E7E3DC] px-3 py-1.5 text-[11px] font-semibold"
                              >
                                {copy.whatsapp}
                              </a>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  </section>
                );
              })}
            </div>
          </Panel>
        )}

        {section === 'mandates' ? (
          <MandateBoard
            locale={locale}
            copy={copy}
            currency={currency}
            pitches={pitches}
            pitchDraft={pitchDraft}
            setPitchDraft={setPitchDraft}
            onSend={sendPitch}
          />
        ) : null}

        {section === 'team' ? (
          <Panel>
            <h2 className="font-display text-2xl font-semibold">
              {copy.teamTitle.split(' ')[0]} <em className="font-editorial">{copy.teamTitle.split(' ').slice(1).join(' ')}</em>
            </h2>
            <p className="mt-1 text-sm text-[#736E66]">{copy.teamLead}</p>
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {seats.map((seat) => (
                <div key={seat.id} className="flex items-center justify-between rounded-2xl border border-[#E7E3DC] px-4 py-3">
                  <div>
                    <p className="text-sm font-semibold">{seat.name}</p>
                    <p className="text-xs text-[#736E66]">{seat.email}</p>
                  </div>
                  <Pill tone="slate">{copy.roles[seat.role]}</Pill>
                </div>
              ))}
            </div>
            {usedSeats >= maxSeats ? (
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
                  <button type="button" onClick={inviteSeat} className="w-full rounded-full bg-[#111111] px-4 py-3 text-sm font-semibold text-white">
                    {copy.invite}
                  </button>
                </div>
              </div>
            )}
            {inviteError ? <p className="mt-3 text-sm text-[#9A3412]">{inviteError}</p> : null}
            <div className="mt-6">
              <Eyebrow>{copy.routing}</Eyebrow>
              <div className="mt-3 space-y-2">
                {visible
                  .filter((d) => d.stage === 'lead' || d.stage === 'pitched')
                  .map((deal) => (
                    <div key={deal.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E7E3DC] px-4 py-3">
                      <p className="text-sm font-semibold">{loc3(locale, deal.title)}</p>
                      <select
                        className="rounded-xl border border-[#E7E3DC] px-3 py-2 text-xs"
                        value={deal.assignedId}
                        onChange={(e) => assign(deal.id, e.target.value)}
                      >
                        {seats.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
              </div>
            </div>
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
            <Link href="/signup?role=agency" className="rounded-full border border-[#E7E3DC] bg-white px-4 py-2 text-xs font-semibold">
              {copy.createAccount}
            </Link>
          </div>
        ) : null}
      </div>
    </DeskShell>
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

function MandateBoard({
  locale,
  copy,
  currency,
  pitches,
  pitchDraft,
  setPitchDraft,
  onSend
}: {
  locale: string;
  copy: ReturnType<typeof agencyCopy>;
  currency: DeskCurrency;
  pitches: SubmittedPitch[];
  pitchDraft: Record<string, { commission: string; days: string; plan: string; state: PitchState }>;
  setPitchDraft: Dispatch<SetStateAction<Record<string, { commission: string; days: string; plan: string; state: PitchState }>>>;
  onSend: (mandate: OpenMandate) => void;
}) {
  return (
    <Panel>
      <h2 className="font-display text-2xl font-semibold">
        {copy.mandatesTitle.split(' ')[0]} <em className="font-editorial">{copy.mandatesTitle.split(' ').slice(1).join(' ')}</em>
      </h2>
      <p className="mt-1 text-sm text-[#736E66]">{copy.mandatesLead}</p>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        {OPEN_MANDATES.map((mandate) => {
          const sent = pitches.find((p) => p.listingId === mandate.listingId);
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
                {mandate.zone} · {mandate.city} · {mandate.surface} m² · {mandate.pitchesIn}{' '}
                {mandate.pitchesIn === 1 ? copy.pitchesInOne : copy.pitchesIn}
              </p>
              <p className="mt-2 text-sm font-semibold" dir="ltr">{formatDesk(mandate.price, mandate.currency, currency, locale, undefined, true)}</p>
              <p className="mt-1 text-xs text-[#736E66]">
                {copy.estimate}: {formatDesk(mandate.estimateLow, mandate.currency, currency, locale, undefined, true)} –{' '}
                {formatDesk(mandate.estimateHigh, mandate.currency, currency, locale, undefined, true)}
              </p>
              <p className="mt-1 text-xs text-[#736E66]">{mandate.sellerMasked}</p>
              {sent ? (
                <p className="mt-3 text-sm font-semibold text-[#1F4D38]">
                  {sent.mode === 'api' ? copy.pitchSent : copy.pitchDemo} {sent.commissionPct} %
                </p>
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
                  <button
                    type="button"
                    onClick={() => onSend(mandate)}
                    className="rounded-full bg-[#111111] px-4 py-2 text-xs font-semibold text-white"
                  >
                    {copy.pitchSend}
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </Panel>
  );
}
