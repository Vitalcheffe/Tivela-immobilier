'use client';

import { useMemo, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { agentCopy } from './copy';
import { loc3 } from './locale';
import { formatDesk, formatPct, type DeskCurrency } from './money';
import {
  AGENT_CITIES,
  BUYER_MATCHES,
  DAILY_SEED,
  RADAR_MANDATES,
  TIVELA_AGENT_KEEP,
  TRADITIONAL_AGENT_KEEP,
  buyerWhatsappHref,
  expectedMonthlyNet,
  filterRadar,
  grossCommission,
  tivelaNet,
  traditionalNet,
  type AgentCity,
  type DailyAction,
  type MarketSide,
  type RadarMandate,
  type ScriptLang
} from './model';
import { CurrencyToggle, DeskShell, Eyebrow, Field, Panel, Pill, inputClass } from './ui';

type Section = 'today' | 'radar' | 'split' | 'match';
type PitchState = 'idle' | 'sending' | 'sent' | 'demo' | 'error' | 'exists';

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
  const [city, setCity] = useState<AgentCity | 'all'>('all');
  const [actions, setActions] = useState<DailyAction[]>(DAILY_SEED);
  const [pitched, setPitched] = useState<Record<string, 'api' | 'demo'>>({});
  const [drafts, setDrafts] = useState<Record<string, { commission: string; plan: string; state: PitchState }>>({});
  const [price, setPrice] = useState(8_900_000);
  const [priceCurrency, setPriceCurrency] = useState<'MAD' | 'AED'>('MAD');
  const [rate, setRate] = useState(2.4);
  const [keepTivela, setKeepTivela] = useState(TIVELA_AGENT_KEEP);
  const [keepAgency, setKeepAgency] = useState(TRADITIONAL_AGENT_KEEP);
  const [cobroker, setCobroker] = useState(0);
  const [closes, setCloses] = useState(2);
  const [scriptLang, setScriptLang] = useState<ScriptLang>(locale === 'ar' || locale === 'en' ? locale : 'fr');

  const radar = useMemo(() => filterRadar(RADAR_MANDATES, side, city), [side, city]);
  const remaining = actions.filter((a) => !a.done).length;
  const nativePriceMad = priceCurrency === 'MAD' ? price : price * (9.7 / 3.6725);
  const gross = grossCommission(price, rate);
  const trad = traditionalNet(price, rate, keepAgency);
  const tivela = tivelaNet(price, rate, keepTivela, cobroker);
  const monthly = expectedMonthlyNet(closes, nativePriceMad, rate);

  async function sendPitch(mandate: RadarMandate) {
    const draft = drafts[mandate.listingId] ?? { commission: String(mandate.commissionHint), plan: '', state: 'idle' as PitchState };
    const commission = Number(draft.commission);
    if (!Number.isFinite(commission) || commission <= 0 || commission > 15 || draft.plan.trim().length < 8) {
      setDrafts((prev) => ({ ...prev, [mandate.listingId]: { ...draft, state: 'error' } }));
      return;
    }
    setDrafts((prev) => ({ ...prev, [mandate.listingId]: { ...draft, state: 'sending' } }));
    let mode: 'api' | 'demo' | 'exists' = 'demo';
    try {
      const res = await fetch('/api/workspace/pitches', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          listing_id: mandate.listingId,
          seller_id: mandate.sellerId,
          commission_pct: commission,
          exclusivity_days: 90,
          pitch_message: draft.plan.trim(),
          marketing_plan_json: { plan: draft.plan.trim(), estimateMid: mandate.estimateMid, kind: 'agent' }
        })
      });
      if (res.ok) mode = 'api';
      else if (res.status === 409) mode = 'exists';
    } catch {
      mode = 'demo';
    }
    if (mode === 'exists') {
      setDrafts((prev) => ({ ...prev, [mandate.listingId]: { ...draft, state: 'exists' } }));
      return;
    }
    setPitched((prev) => ({ ...prev, [mandate.listingId]: mode }));
    setDrafts((prev) => ({ ...prev, [mandate.listingId]: { ...draft, state: mode === 'api' ? 'sent' : 'demo' } }));
    setActions((prev) => prev.map((a) => (a.id === 'pitch' ? { ...a, done: true } : a)));
  }

  const nav: { id: Section; label: string }[] = [
    { id: 'today', label: copy.navToday },
    { id: 'radar', label: copy.navRadar },
    { id: 'split', label: copy.navSplit },
    { id: 'match', label: copy.navMatch }
  ];

  return (
    <DeskShell preview={preview}>
      <div className={preview ? 'p-3 md:p-4' : 'mx-auto max-w-[92rem] px-4 py-6 md:px-6 md:py-8'}>
        {!preview ? (
          <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <Eyebrow>{copy.workspaceEyebrow}</Eyebrow>
              <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight md:text-4xl">
                {copy.workspaceTitle.split(' ')[0]} <em className="font-editorial">{copy.workspaceTitle.split(' ').slice(1).join(' ')}</em>
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-[#736E66]">{copy.workspaceLead}</p>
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

        <p className="mb-4 rounded-2xl border border-[#E7E3DC] bg-white px-4 py-3 text-xs text-[#736E66]">{copy.demoBanner}</p>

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
          <p className="mt-2 text-sm">
            {remaining > 0
              ? loc3(locale, actions.find((a) => !a.done)?.detail ?? actions[0].detail)
              : copy.routineLead}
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
                      setActions((prev) => prev.map((a) => (a.id === action.id ? { ...a, done: true } : a)));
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
                const sent = pitched[mandate.listingId];
                const draft = drafts[mandate.listingId] ?? {
                  commission: String(mandate.commissionHint),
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
                    </div>
                    <h3 className="mt-3 text-base font-semibold">{loc3(locale, mandate.title)}</h3>
                    <p className="text-xs text-[#736E66]">
                      {mandate.zone} · {mandate.city} · {mandate.surface} m²
                    </p>
                    <p className="mt-2 text-sm font-semibold" dir="ltr">{formatDesk(mandate.price, mandate.currency, currency, locale, undefined, true)}</p>
                    <p className="mt-1 text-xs text-[#736E66]">
                      {copy.estimate}: {formatDesk(mandate.estimateLow, mandate.currency, currency, locale, undefined, true)} –{' '}
                      {formatDesk(mandate.estimateHigh, mandate.currency, currency, locale, undefined, true)}
                    </p>
                    {sent ? (
                      <p className="mt-3 text-sm font-semibold text-[#1F4D38]">{sent === 'api' ? copy.pitchSent : copy.pitchDemo}</p>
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
                        <button
                          type="button"
                          onClick={() => sendPitch(mandate)}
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
            <div className="mt-4 grid gap-3 md:grid-cols-2">
              {BUYER_MATCHES.map((match) => (
                <article key={match.id} className="rounded-2xl border border-[#E7E3DC] p-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold" dir="ltr">
                      {match.name}
                    </h3>
                    <Pill tone="emerald">
                      {copy.score} {match.score}
                    </Pill>
                  </div>
                  <p className="mt-1 text-xs text-[#736E66]">
                    {match.city} · {formatDesk(match.budget, match.currency, currency, locale, undefined, true)}
                  </p>
                  <p className="mt-2 text-sm">{loc3(locale, match.intent)}</p>
                  <p className="mt-2 text-xs font-semibold">{loc3(locale, match.listingTitle)}</p>
                  <div className="mt-2">
                    <Pill tone={match.mandateLocked ? 'emerald' : 'stone'}>{match.mandateLocked ? copy.unlocked : copy.masked}</Pill>
                  </div>
                  <p className="mt-2 text-xs text-[#736E66]">{match.mandateLocked ? match.phone : match.phoneMasked}</p>
                  <a
                    href={buyerWhatsappHref(match, scriptLang)}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => setActions((prev) => prev.map((a) => (a.id === 'whatsapp' ? { ...a, done: true } : a)))}
                    className="mt-3 inline-flex rounded-full bg-[#111111] px-4 py-2 text-xs font-semibold text-white"
                  >
                    {copy.whatsapp}
                  </a>
                </article>
              ))}
            </div>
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
