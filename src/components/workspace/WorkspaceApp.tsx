'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { TivelaMark } from '@/components/brand/TivelaLogo';
import { FloorPlan } from '@/components/brand/FloorPlan';
import { DEMO_DEALS, STAGES, type DealStage, type DemoDeal, type WorkspaceRole } from '@/lib/workspace-demo';

const NAV = [
  ['/workspace/properties', 'Properties'],
  ['/workspace/mandates', 'Mandates / Sellers'],
  ['/workspace', 'Deals'],
  ['/workspace/leads', 'Leads'],
  ['/workspace/tasks', 'Tasks'],
  ['/workspace/contacts', 'Contacts'],
  ['/workspace/messages', 'Messages']
] as const;

const ANALYTICS = [
  ['/workspace/analytics', 'Sales Analytics'],
  ['/workspace/performance', 'Agent Performance'],
  ['/workspace/funnel', 'Conversion Funnel']
] as const;

export function WorkspaceApp({ locale }: { locale: string }) {
  const pathname = usePathname();
  const params = useSearchParams();
  const [role, setRole] = useState<WorkspaceRole>('agency');
  const [market, setMarket] = useState('all');
  const [deals, setDeals] = useState(DEMO_DEALS);
  const [open, setOpen] = useState<DemoDeal | null>(null);
  const [tab, setTab] = useState<'activity' | 'messages'>('activity');
  const [pitches, setPitches] = useState<Record<string, 'pending' | 'accepted' | 'declined'>>({});

  useEffect(() => {
    const q = params.get('role') as WorkspaceRole | null;
    const saved = window.localStorage.getItem('tivela-role') as WorkspaceRole | null;
    if (q && ['seller', 'buyer', 'agent', 'agency'].includes(q)) {
      setRole(q);
      window.localStorage.setItem('tivela-role', q);
    } else if (saved) setRole(saved);
  }, [params]);

  const section = pathname.split('/workspace')[1] || '';
  const visibleDeals = deals.filter((d) => market === 'all' || (market === 'ma' ? d.price.includes('MAD') : d.price.includes('AED')));

  function move(id: string, stage: DealStage) {
    setDeals((prev) => prev.map((d) => (d.id === id ? { ...d, stage } : d)));
  }

  return (
    <div className="min-h-screen bg-[#F3F3F3] p-3 md:p-6">
      <div className="mx-auto flex min-h-[calc(100vh-48px)] max-w-[1500px] overflow-hidden rounded-[28px] border border-line bg-white shadow-lift">
        <aside className="w-60 shrink-0 border-e border-line p-4 max-md:hidden">
          {/* desktop nav */}
          <div className="flex items-center gap-2">
            <TivelaMark className="h-7 w-7" />
            <select
              value={role}
              onChange={(e) => {
                const next = e.target.value as WorkspaceRole;
                setRole(next);
                window.localStorage.setItem('tivela-role', next);
              }}
              className="input !py-1.5 text-xs"
            >
              <option value="agency">Agence démo</option>
              <option value="agent">Agent démo</option>
              <option value="seller">Vendeur démo</option>
              <option value="buyer">Acheteur démo</option>
            </select>
          </div>
          <p className="mt-6 text-[10px] font-semibold tracking-widest text-muted">CRM</p>
          <nav className="mt-2 space-y-1">
            {NAV.map(([href, label]) => (
              <Link key={href} href={`/${locale}${href}`} className={`block rounded-lg px-3 py-2 text-sm ${pathname.endsWith(href) || (href === '/workspace' && pathname.endsWith('/workspace')) ? 'bg-surface font-medium' : 'text-ink/70'}`}>
                {label}
              </Link>
            ))}
          </nav>
          <p className="mt-6 text-[10px] font-semibold tracking-widest text-muted">ANALYTICS</p>
          <nav className="mt-2 space-y-1">
            {ANALYTICS.map(([href, label]) => (
              <Link key={href} href={`/${locale}${href}`} className="block rounded-lg px-3 py-2 text-sm text-ink/70">{label}</Link>
            ))}
          </nav>
          <p className="mt-6 text-[10px] font-semibold tracking-widest text-muted">SYSTEM SETTINGS</p>
          <nav className="mt-2 space-y-1 text-sm text-ink/70">
            <Link href={`/${locale}/workspace/team`} className="block rounded-lg px-3 py-2">Team & Seats</Link>
            <Link href={`/${locale}/workspace/settings`} className="block rounded-lg px-3 py-2">Settings</Link>
            <Link href={`/${locale}`} className="block rounded-lg px-3 py-2">Retour vitrine</Link>
          </nav>
        </aside>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3">
            <input className="input max-w-md" placeholder="Search by client, phone or property ID" />
            <select value={market} onChange={(e) => setMarket(e.target.value)} className="input !w-auto">
              <option value="all">All markets</option>
              <option value="ma">Morocco</option>
              <option value="ae">United Arab Emirates</option>
            </select>
            <nav className="flex gap-2 overflow-x-auto md:hidden">
              <Link href={`/${locale}/workspace`} className="text-xs underline">Deals</Link>
              <Link href={`/${locale}/workspace/mandates`} className="text-xs underline">Mandats</Link>
              <Link href={`/${locale}/workspace/analytics`} className="text-xs underline">Analytics</Link>
            </nav>
            <span className="ms-auto rounded-full bg-surface px-3 py-1 text-xs">Démo · {role}</span>
            {role === 'agency' ? <button type="button" className="btn-secondary !py-2 text-xs">+ Invite Member</button> : null}
          </div>

          <div className="p-5">
            {section === '' ? <Pipeline deals={visibleDeals} onOpen={setOpen} onMove={move} /> : null}
            {section === '/mandates' ? <Mandates role={role} pitches={pitches} setPitches={setPitches} /> : null}
            {section === '/analytics' || section === '/performance' || section === '/funnel' ? <Analytics kind={section} /> : null}
            {section === '/properties' || section === '/leads' || section === '/tasks' || section === '/contacts' || section === '/messages' || section === '/team' || section === '/settings' ? (
              <SimplePanel title={section.replace('/', '')} role={role} />
            ) : null}
          </div>
        </div>
      </div>

      {open ? (
        <div className="fixed inset-0 z-[80] flex justify-end bg-black/20" onClick={() => setOpen(null)}>
          <div className="h-full w-full max-w-md overflow-auto bg-white p-5 shadow-lift" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="text-sm underline" onClick={() => setOpen(null)}>Fermer</button>
            <p className="mt-3 text-xs text-muted">#{open.id}</p>
            <h2 className="mt-1 text-2xl font-semibold">{open.title}</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {['WhatsApp', 'Call', 'Email', 'Attach'].map((a) => <button key={a} type="button" className="rounded-full border border-line px-3 py-1.5 text-xs">{a}</button>)}
            </div>
            <dl className="mt-6 space-y-3 text-sm">
              {[
                ['Broker', 'Agent démo'],
                ['State', STAGES.find((s) => s.id === open.stage)?.label ?? ''],
                ['Priority', open.priority],
                ['Location', open.city],
                ['Value', open.price],
                ['Closing Date', open.date],
                ['Client', 'Dossier démo']
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 border-b border-line pb-2">
                  <dt className="text-muted">{k}</dt>
                  <dd className="font-medium">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-6 flex gap-2">
              <button type="button" onClick={() => setTab('activity')} className={`rounded-full px-3 py-1.5 text-xs ${tab === 'activity' ? 'bg-ink text-white' : 'bg-surface'}`}>Activity</button>
              <button type="button" onClick={() => setTab('messages')} className={`rounded-full px-3 py-1.5 text-xs ${tab === 'messages' ? 'bg-ink text-white' : 'bg-surface'}`}>Messages</button>
            </div>
            <p className="mt-4 text-sm text-muted">{tab === 'activity' ? 'Note de démonstration ajoutée au dossier.' : ' fil de messages de démonstration.'}</p>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function Pipeline({ deals, onOpen, onMove }: { deals: DemoDeal[]; onOpen: (d: DemoDeal) => void; onMove: (id: string, stage: DealStage) => void }) {
  return (
    <div>
      <h1 className="text-3xl font-semibold tracking-tight">Deals pipeline</h1>
      <div className="mt-5 grid gap-3 md:grid-cols-3">
        <Kpi title="Pipeline Value" a="24.5M" b="490k" note="Total Asset Volume · Commission" />
        <Kpi title="Deal Activity" a="20" b="5" note="Viewings Booked · Offers Sent" />
        <Kpi title="Conversion & Speed" a="42" b="12%" note="Avg. Days to Close · Win Rate" />
      </div>
      <div className="mt-6 grid gap-3 xl:grid-cols-4">
        {STAGES.map((stage) => {
          const items = deals.filter((d) => d.stage === stage.id);
          return (
            <section
              key={stage.id}
              className="rounded-2xl bg-surface p-3"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                const id = e.dataTransfer.getData('text/plain');
                if (id) onMove(id, stage.id);
              }}
            >
              <div className="mb-3 h-1 rounded-full" style={{ background: stage.color }} />
              <p className="text-sm font-semibold">{stage.label} <span className="text-muted">{items.length}</span></p>
              <div className="mt-3 space-y-3">
                {items.map((deal) => (
                  <article
                    key={deal.id}
                    draggable
                    onDragStart={(e) => e.dataTransfer.setData('text/plain', deal.id)}
                    className="cursor-pointer rounded-2xl border border-line bg-white p-3"
                    onClick={() => onOpen(deal)}
                  >
                    <div className="flex items-center justify-between text-[11px] text-muted">
                      <span>#{deal.id}</span>
                      <span className="rounded-full bg-surface px-2 py-0.5">{deal.priority}</span>
                    </div>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      <div className="h-24 overflow-hidden rounded-lg border border-line"><FloorPlan label="Plan" /></div>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={deal.photo} alt="" className="h-24 w-full rounded-lg object-cover" />
                    </div>
                    <p className="mt-2 text-sm font-medium">{deal.title}</p>
                    <p className="mt-1 text-lg font-semibold">{deal.price}</p>
                    <p className="mt-1 text-xs text-muted">{deal.city} · {deal.date}</p>
                    <p className="mt-2 text-[11px] text-muted">{deal.comments} comments · {deal.files} files</p>
                  </article>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function Kpi({ title, a, b, note }: { title: string; a: string; b: string; note: string }) {
  return (
    <div className="rounded-2xl border border-line p-4">
      <p className="text-sm font-semibold">{title}</p>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <p className="text-2xl font-semibold">{a}</p>
        <p className="text-2xl font-semibold">{b}</p>
      </div>
      <p className="mt-2 text-xs text-muted">{note}</p>
    </div>
  );
}

function Mandates({
  role,
  pitches,
  setPitches
}: {
  role: WorkspaceRole;
  pitches: Record<string, 'pending' | 'accepted' | 'declined'>;
  setPitches: (v: Record<string, 'pending' | 'accepted' | 'declined'>) => void;
}) {
  const [stored, setStored] = useState<{ id: string; city: string; type: string; price: string }[]>([]);
  useEffect(() => {
    try {
      setStored(JSON.parse(window.localStorage.getItem('tivela-mandates') || '[]'));
    } catch {
      setStored([]);
    }
  }, []);
  const rows = stored.length ? stored : [{ id: 'M-DEMO', city: 'casablanca', type: 'villa', price: '8500000' }];

  return (
    <div>
      <h1 className="text-3xl font-semibold">Mandates / Sellers</h1>
      <p className="mt-2 text-sm text-muted">Les vendeurs publient. Les agents proposent une représentation. Données de démonstration.</p>
      <div className="mt-6 space-y-3">
        {rows.map((row) => (
          <article key={row.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line p-4">
            <div>
              <p className="font-semibold">{row.type} · {row.city}</p>
              <p className="text-sm text-muted">{row.price} · {row.id}</p>
            </div>
            {role === 'seller' ? (
              <div className="flex gap-2">
                <button type="button" className="btn-primary !py-2" onClick={() => setPitches({ ...pitches, [row.id]: 'accepted' })}>Accept</button>
                <button type="button" className="btn-secondary !py-2" onClick={() => setPitches({ ...pitches, [row.id]: 'declined' })}>Decline</button>
              </div>
            ) : (
              <button type="button" className="btn-primary !py-2" onClick={() => setPitches({ ...pitches, [row.id]: 'pending' })}>Envoyer un pitch</button>
            )}
            {pitches[row.id] ? <span className="text-xs text-muted">{pitches[row.id]}</span> : null}
          </article>
        ))}
      </div>
    </div>
  );
}

function Analytics({ kind }: { kind: string }) {
  const bars = kind === '/funnel' ? [100, 72, 41, 18] : [42, 58, 36, 70, 64, 80];
  return (
    <div>
      <h1 className="text-3xl font-semibold">{kind === '/funnel' ? 'Conversion Funnel' : kind === '/performance' ? 'Agent Performance' : 'Sales Analytics'}</h1>
      <p className="mt-2 text-sm text-muted">Visualisation de démonstration, non contractuelle.</p>
      <div className="mt-8 flex h-56 items-end gap-3">
        {bars.map((n, i) => <div key={i} className="flex-1 rounded-t-lg bg-ink" style={{ height: `${n}%` }} />)}
      </div>
    </div>
  );
}

function SimplePanel({ title, role }: { title: string; role: WorkspaceRole }) {
  return (
    <div>
      <h1 className="text-3xl font-semibold capitalize">{title}</h1>
      <p className="mt-3 text-sm text-muted">Vue {role} de démonstration. Les leads réels restent dans l’administration authentifiée.</p>
    </div>
  );
}
