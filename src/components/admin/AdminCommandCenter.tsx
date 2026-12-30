'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Download,
  Home,
  MessageCircle,
  Radio,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Users
} from 'lucide-react';
import {
  PUBLISH_CITIES,
  SOURCE_FILTERS,
  buildMetaAudienceCsv,
  computeKpis,
  downloadCsv,
  formatWhen,
  matchesSourceFilter,
  pipelineStatusLabel,
  whatsappHref,
  type CommandAgency,
  type CommandLead,
  type CommandProperty,
  type CommandSnapshot,
  type PipelineStatus,
  type PublishCityId,
  type SourceFilter
} from './command-center-model';
import { DonutChart, GradientBars, KpiCounter, bucketByDay } from '@/components/workspace-os/charts';
import { AdminDataHealth } from './AdminDataHealth';
import { MarketBoard } from '@/components/workspace-os/MarketBoard';
import { NextAction } from '@/components/workspace-os/NextAction';
import { ScenarioLab } from '@/components/workspace-os/ScenarioLab';
import { LaunchDashboard } from './LaunchDashboard';
import '@/components/workspace-os/workspace-os.css';

const TABS = [
  { id: 'leads', label: 'Leads & Revenue Pipeline' },
  { id: 'publish', label: 'Publish New Real Property' },
  { id: 'agencies', label: 'Agency Verification' }
] as const;

type TabId = (typeof TABS)[number]['id'];

const SOURCE_LABELS: Record<SourceFilter, string> = {
  all: 'All sources',
  billing_upgrade: 'Agency upgrades',
  seller_express: 'Seller mandates',
  ai_advisor: 'AI advisor',
  offplan_brochure: 'Off-plan brochure'
};

const STATUS_OPTIONS: PipelineStatus[] = ['new', 'contacted', 'qualified', 'closed'];

export function AdminCommandCenter({ initial }: { initial: CommandSnapshot }) {
  const [tab, setTab] = useState<TabId>('leads');
  const [snapshot, setSnapshot] = useState(initial);
  const [live, setLive] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [source, setSource] = useState<SourceFilter>('all');
  const [savingLead, setSavingLead] = useState<string | null>(null);
  const [savingAgency, setSavingAgency] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [seatHint, setSeatHint] = useState<string | null>(null);

  const kpis = useMemo(() => computeKpis(snapshot), [snapshot]);
  const filteredLeads = useMemo(
    () => snapshot.leads.filter((lead) => matchesSourceFilter(lead, source)),
    [snapshot.leads, source]
  );

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const [leadsRes, propertiesRes, agenciesRes] = await Promise.all([
        fetch('/api/admin/leads', { cache: 'no-store' }),
        fetch('/api/admin/properties', { cache: 'no-store' }),
        fetch('/api/admin/agencies', { cache: 'no-store' })
      ]);
      if (leadsRes.status === 401 || propertiesRes.status === 401 || agenciesRes.status === 401) {
        window.location.href = '/admin/login?next=/admin';
        return;
      }
      if (!leadsRes.ok || !propertiesRes.ok || !agenciesRes.ok) throw new Error('refresh_failed');
      const leadsJson = (await leadsRes.json()) as { leads: CommandLead[]; sample: boolean };
      const propertiesJson = (await propertiesRes.json()) as { properties: CommandProperty[]; sample: boolean };
      const agenciesJson = (await agenciesRes.json()) as { agencies: CommandAgency[]; sample: boolean };
      setSnapshot({
        leads: leadsJson.leads,
        properties: propertiesJson.properties,
        agencies: agenciesJson.agencies,
        sample: leadsJson.sample || propertiesJson.sample || agenciesJson.sample,
        generated_at: new Date().toISOString()
      });
      setLive(true);
    } catch {
      setLive(false);
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      void refresh();
    }, 12000);
    return () => window.clearInterval(timer);
  }, [refresh]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 5000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  async function updateLeadStatus(id: string, status: string) {
    setSavingLead(id);
    const previous = snapshot.leads;
    setSnapshot((current) => ({
      ...current,
      leads: current.leads.map((lead) => (lead.id === id ? { ...lead, status } : lead))
    }));
    try {
      const res = await fetch('/api/admin/leads', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status })
      });
      if (res.status === 401) {
        window.location.href = '/admin/login?next=/admin';
        return;
      }
      if (!res.ok) throw new Error('status_failed');
    } catch {
      setSnapshot((current) => ({ ...current, leads: previous }));
      setNotice('Lead status could not be saved.');
    } finally {
      setSavingLead(null);
    }
  }

  async function patchAgency(id: string, patch: { verified?: boolean; max_seats?: number }) {
    setSavingAgency(id);
    const previous = snapshot.agencies;
    setSnapshot((current) => ({
      ...current,
      agencies: current.agencies.map((agency) => (agency.id === id ? { ...agency, ...patch } : agency))
    }));
    try {
      const res = await fetch('/api/admin/agencies', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, ...patch })
      });
      if (res.status === 401) {
        window.location.href = '/admin/login?next=/admin';
        return;
      }
      if (!res.ok) throw new Error('agency_failed');
    } catch {
      setSnapshot((current) => ({ ...current, agencies: previous }));
      setNotice('Agency update could not be saved.');
    } finally {
      setSavingAgency(null);
    }
  }

  function exportCsv() {
    downloadCsv(`tivela-meta-audience-${new Date().toISOString().slice(0, 10)}.csv`, buildMetaAudienceCsv(filteredLeads));
  }

  const kpiCards = [
    { label: 'Total Leads', value: kpis.totalLeads, icon: Users },
    { label: 'Seller Mandates', value: kpis.sellerMandates, icon: Home, hint: '/vendre-express' },
    { label: 'Agency Upgrade Intents', value: kpis.agencyUpgradeIntents, icon: Sparkles, hint: '/tarifs' },
    { label: 'Live Properties', value: kpis.liveProperties, icon: Building2 },
    { label: 'Agencies Pending Verification', value: kpis.agenciesPendingVerification, icon: ShieldCheck }
  ];

  return (
    <div className="space-y-6 text-ink">
      <div className="flex flex-wrap gap-2 sm:hidden">
        {[
          { href: '/admin/leads', label: 'Leads' },
          { href: '/admin/programs', label: 'Programmes' },
          { href: '/admin/conversations', label: 'Conversations' },
          { href: '/admin/previews', label: 'Previews' }
        ].map((link) => (
          <a key={link.href} href={link.href} className="rounded-full border border-line bg-white px-3 py-1.5 text-xs font-semibold">
            {link.label}
          </a>
        ))}
      </div>

      <div className="tivela-os-panel">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="tivela-os-title">Pilotage <em>en direct</em></h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${
                live ? 'bg-emerald-400/15 text-emerald-300' : 'bg-amber-400/15 text-amber-200'
              }`}
            >
              <Radio size={12} />
              {live ? 'Live' : 'Hors ligne'}
            </span>
            {snapshot.sample ? (
              <span className="tivela-os-chip tivela-os-chip-orange">Service role absent — listes vides, aucune donnée d’exemple</span>
            ) : (
              <span className="tivela-os-chip tivela-os-chip-green">Données réelles</span>
            )}
            <button
              type="button"
              onClick={() => void refresh()}
              className="inline-flex items-center gap-2 rounded-full bg-white text-[#0B0B0F] px-3 py-1.5 text-xs font-semibold"
            >
              <RefreshCw size={12} className={refreshing ? 'animate-spin' : ''} />
              Refresh
            </button>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 xl:grid-cols-5 gap-3">
          {kpiCards.map((card) => (
            <div key={card.label} className="tivela-os-panel tivela-os-panel-strong">
              <KpiCounter label={card.label} value={String(card.value)} hint={card.hint} />
            </div>
          ))}
        </div>
        <div className="tivela-os-grid mt-4" style={{ gridTemplateColumns: '1.2fr 0.8fr' }}>
          <div>
            <p className="tivela-os-kicker">Leads · 7 jours</p>
            <GradientBars series={bucketByDay(snapshot.leads.map((lead) => lead.created_at), 7)} emptyLabel="Aucun lead réel sur cette période." />
          </div>
          <DonutChart
            emptyLabel="Aucun lead réel."
            center={String(snapshot.leads.length)}
            caption="Leads"
            slices={[
              { label: 'Nouveaux', value: snapshot.leads.filter((lead) => lead.status === 'new').length, color: '#2f55ff' },
              { label: 'Qualifiés', value: snapshot.leads.filter((lead) => lead.status === 'qualified').length, color: '#3ccb7f' },
              { label: 'Clos', value: snapshot.leads.filter((lead) => lead.status === 'closed').length, color: '#ff5fa8' }
            ]}
          />
        </div>
      </div>

      <NextAction
        title={snapshot.agencies.some((agency) => !agency.verified) ? 'Vérifier les agences' : 'Traiter les leads'}
        cta="Leads"
        href="/admin/leads"
      />
      <LaunchDashboard snapshot={snapshot} />
      <AdminDataHealth properties={snapshot.properties} agencies={snapshot.agencies} />
      <ScenarioLab locale="fr" />
      <MarketBoard locale="fr" />

      {notice ? (
        <p className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{notice}</p>
      ) : null}

      <div className="flex gap-2 overflow-x-auto pb-1">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold border ${
              tab === item.id ? 'bg-[#0B0B0F] text-white border-[#0B0B0F]' : 'bg-white text-ink border-line'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'leads' ? (
        <LeadsPipeline
          leads={filteredLeads}
          source={source}
          savingLead={savingLead}
          onSource={setSource}
          onExport={exportCsv}
          onStatus={updateLeadStatus}
        />
      ) : null}

      {tab === 'publish' ? (
        <PublishPropertyForm
          sample={snapshot.sample}
          onPublished={(persisted) => {
            setNotice(persisted ? 'Property saved to the live catalogue.' : 'Property saved in demo mode. Connect Supabase to persist live.');
            void refresh();
          }}
        />
      ) : null}

      {tab === 'agencies' ? (
        <AgencyVerification
          agencies={snapshot.agencies}
          savingAgency={savingAgency}
          seatHint={seatHint}
          onSeatHint={setSeatHint}
          onPatch={patchAgency}
        />
      ) : null}

      <p className="text-xs text-muted tabular-nums">Last sync {formatWhen(snapshot.generated_at)}</p>
    </div>
  );
}

function LeadsPipeline({
  leads,
  source,
  savingLead,
  onSource,
  onExport,
  onStatus
}: {
  leads: CommandLead[];
  source: SourceFilter;
  savingLead: string | null;
  onSource: (value: SourceFilter) => void;
  onExport: () => void;
  onStatus: (id: string, status: string) => void;
}) {
  return (
    <section className="rounded-[28px] border border-line bg-white p-4 md:p-6 space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-xl font-semibold">Leads & Revenue Pipeline</h2>
          <p className="text-sm text-muted tabular-nums">{leads.length} leads in this filter.</p>
        </div>
        <button type="button" onClick={onExport} className="btn-secondary !py-2.5 !px-4 self-start">
          <Download size={14} /> Export CSV
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {SOURCE_FILTERS.map((filter) => (
          <button
            key={filter}
            type="button"
            onClick={() => onSource(filter)}
            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold border ${
              source === filter ? 'bg-[#0B0B0F] text-white border-[#0B0B0F]' : 'bg-canvas text-ink border-line'
            }`}
          >
            {SOURCE_LABELS[filter]}
          </button>
        ))}
      </div>

      <div className="grid gap-3 md:hidden">
        {leads.map((lead) => {
          const wa = whatsappHref(lead.phone, lead.name);
          const statusValue = STATUS_OPTIONS.includes(lead.status as PipelineStatus) ? lead.status : lead.status;
          return (
            <article key={lead.id} className={`rounded-2xl border border-line p-4 space-y-3 ${savingLead === lead.id ? 'opacity-50' : ''}`}>
              <div>
                <p className="font-medium">{lead.name ?? '—'}</p>
                <p className="text-xs text-muted">{lead.phone ?? lead.email ?? '—'}</p>
                <p className="text-[11px] text-muted tabular-nums">{formatWhen(lead.created_at)} · {lead.source} · score {lead.lead_score}</p>
              </div>
              <p className="text-sm text-muted">{lead.interest ?? '—'}</p>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={statusValue}
                  onChange={(event) => onStatus(lead.id, event.target.value)}
                  className="input !w-auto !py-2 text-base"
                >
                  {STATUS_OPTIONS.map((status) => (
                    <option key={status} value={status}>
                      {pipelineStatusLabel(status)}
                    </option>
                  ))}
                  {!STATUS_OPTIONS.includes(lead.status as PipelineStatus) ? (
                    <option value={lead.status}>{pipelineStatusLabel(lead.status)}</option>
                  ) : null}
                </select>
                {wa ? (
                  <a
                    href={wa}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#0B0B0F] text-white px-3 py-2 text-xs font-semibold"
                  >
                    <MessageCircle size={12} /> WhatsApp Direct
                  </a>
                ) : (
                  <span className="text-xs text-muted">No phone</span>
                )}
              </div>
            </article>
          );
        })}
        {leads.length === 0 ? <p className="py-4 text-sm text-muted">No leads for this filter.</p> : null}
      </div>

      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-sm min-w-[860px]">
          <thead>
            <tr className="text-left text-[11px] uppercase tracking-wide text-muted border-b border-line">
              <th className="py-3 pr-4">Lead</th>
              <th className="py-3 pr-4">Source</th>
              <th className="py-3 pr-4">Score</th>
              <th className="py-3 pr-4">Status</th>
              <th className="py-3 pr-4">WhatsApp</th>
              <th className="py-3">Interest</th>
            </tr>
          </thead>
          <tbody>
            {leads.map((lead) => {
              const wa = whatsappHref(lead.phone, lead.name);
              const statusValue = STATUS_OPTIONS.includes(lead.status as PipelineStatus) ? lead.status : lead.status;
              return (
                <tr key={lead.id} className={`border-b border-line last:border-0 ${savingLead === lead.id ? 'opacity-50' : ''}`}>
                  <td className="py-3 pr-4">
                    <p className="font-medium">{lead.name ?? '—'}</p>
                    <p className="text-xs text-muted">{lead.phone ?? lead.email ?? '—'}</p>
                    <p className="text-[11px] text-muted tabular-nums">{formatWhen(lead.created_at)}</p>
                  </td>
                  <td className="py-3 pr-4 text-muted">{lead.source}</td>
                  <td className="py-3 pr-4 font-semibold tabular-nums">{lead.lead_score}</td>
                  <td className="py-3 pr-4">
                    <select
                      value={statusValue}
                      onChange={(event) => onStatus(lead.id, event.target.value)}
                      className="input !w-auto !py-1.5 text-base"
                    >
                      {STATUS_OPTIONS.map((status) => (
                        <option key={status} value={status}>
                          {pipelineStatusLabel(status)}
                        </option>
                      ))}
                      {!STATUS_OPTIONS.includes(lead.status as PipelineStatus) ? (
                        <option value={lead.status}>{pipelineStatusLabel(lead.status)}</option>
                      ) : null}
                    </select>
                  </td>
                  <td className="py-3 pr-4">
                    {wa ? (
                      <a
                        href={wa}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#0B0B0F] text-white px-3 py-1.5 text-xs font-semibold"
                      >
                        <MessageCircle size={12} /> WhatsApp Direct
                      </a>
                    ) : (
                      <span className="text-xs text-muted">No phone</span>
                    )}
                  </td>
                  <td className="py-3 text-muted max-w-64 truncate">{lead.interest ?? '—'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {leads.length === 0 ? <p className="py-8 text-sm text-muted">No leads for this filter.</p> : null}
      </div>
    </section>
  );
}

function PublishPropertyForm({
  sample,
  onPublished
}: {
  sample: boolean;
  onPublished: (persisted: boolean) => void;
}) {
  const [cityId, setCityId] = useState<PublishCityId>('bouskoura');
  const city = PUBLISH_CITIES.find((item) => item.id === cityId) ?? PUBLISH_CITIES[0];
  const [title, setTitle] = useState('');
  const [neighborhood, setNeighborhood] = useState<string>(city.neighborhood);
  const [price, setPrice] = useState('');
  const [currency, setCurrency] = useState<'MAD' | 'AED'>(city.currency);
  const [surface, setSurface] = useState('');
  const [bedrooms, setBedrooms] = useState('4');
  const [gallery, setGallery] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  function onCityChange(next: PublishCityId) {
    const selected = PUBLISH_CITIES.find((item) => item.id === next) ?? PUBLISH_CITIES[0];
    setCityId(next);
    setNeighborhood(selected.neighborhood);
    setCurrency(selected.currency);
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    const priceValue = Number(price);
    const surfaceValue = Number(surface);
    const bedroomsValue = Number(bedrooms);
    if (title.trim().length < 3) {
      setError('Title must be at least 3 characters.');
      return;
    }
    if (!Number.isFinite(priceValue) || priceValue <= 0) {
      setError('Enter a numeric price greater than 0.');
      return;
    }
    if (!Number.isInteger(surfaceValue) || surfaceValue <= 0) {
      setError('Enter a whole-number surface in m².');
      return;
    }
    if (!Number.isInteger(bedroomsValue) || bedroomsValue < 0) {
      setError('Enter a whole-number bedroom count.');
      return;
    }
    setBusy(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await fetch('/api/admin/properties', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          city: city.label,
          neighborhood: neighborhood.trim(),
          price: priceValue,
          currency,
          surface: surfaceValue,
          bedrooms: bedroomsValue,
          gallery: gallery
            .split('\n')
            .map((line) => line.trim())
            .filter(Boolean),
          category: bedroomsValue >= 4 ? 'villa' : 'penthouse'
        })
      });
      if (res.status === 401) {
        window.location.href = '/admin/login?next=/admin';
        return;
      }
      const json = (await res.json()) as { ok?: boolean; persisted?: boolean; slug?: string; error?: string };
      if (!res.ok) throw new Error(json.error ?? 'publish_failed');
      setSuccess(
        json.persisted
          ? `Published: /fr/collection/${json.slug}`
          : `Saved in demo mode: /fr/collection/${json.slug}. Connect Supabase to persist live.`
      );
      setTitle('');
      setPrice('');
      setSurface('');
      setGallery('');
      onPublished(Boolean(json.persisted));
    } catch {
      setError('Publication failed. Check the fields and the admin session.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-[28px] border border-line bg-white p-4 md:p-6">
      <div className="mb-5">
        <h2 className="text-xl font-semibold">Publish New Real Property</h2>
        <p className="text-sm text-muted mt-1">
          Real villas and apartments in Bouskoura, Anfa, Marrakech, Dubai, Abu Dhabi, or RAK. Published as live inventory.
        </p>
        {sample ? <p className="text-xs text-amber-800 mt-2">Without Supabase, publication stays in demo mode.</p> : null}
      </div>

      <form onSubmit={onSubmit} className="grid gap-4 md:grid-cols-2">
        <label className="block md:col-span-2">
          <span className="field-label">Title</span>
          <input className="input text-base" value={title} onChange={(e) => setTitle(e.target.value)} required minLength={3} placeholder="Contemporary villa with pool, Bouskoura" />
        </label>
        <label className="block">
          <span className="field-label">City</span>
          <select className="input text-base" value={cityId} onChange={(e) => onCityChange(e.target.value as PublishCityId)}>
            {PUBLISH_CITIES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="field-label">Neighborhood</span>
          <input className="input text-base" value={neighborhood} onChange={(e) => setNeighborhood(e.target.value)} required />
        </label>
        <label className="block">
          <span className="field-label">Price</span>
          <input className="input text-base tabular-nums" inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value)} required placeholder="8900000" />
        </label>
        <label className="block">
          <span className="field-label">Currency</span>
          <select className="input text-base" value={currency} onChange={(e) => setCurrency(e.target.value as 'MAD' | 'AED')}>
            <option value="MAD">MAD</option>
            <option value="AED">AED</option>
          </select>
        </label>
        <label className="block">
          <span className="field-label">Surface m²</span>
          <input className="input text-base tabular-nums" inputMode="numeric" value={surface} onChange={(e) => setSurface(e.target.value)} required />
        </label>
        <label className="block">
          <span className="field-label">Bedrooms</span>
          <input className="input text-base tabular-nums" inputMode="numeric" value={bedrooms} onChange={(e) => setBedrooms(e.target.value)} required />
        </label>
        <label className="block md:col-span-2">
          <span className="field-label">Gallery image URLs</span>
          <textarea
            className="input text-base min-h-28"
            value={gallery}
            onChange={(e) => setGallery(e.target.value)}
            placeholder={'https://…\n/media/editorial/villa-lumen.jpg'}
          />
        </label>
        {error ? <p className="md:col-span-2 text-sm text-red-600">{error}</p> : null}
        {success ? (
          <p className="md:col-span-2 text-sm text-yield inline-flex items-center gap-2">
            <CheckCircle2 size={14} /> {success}
          </p>
        ) : null}
        <div className="md:col-span-2">
          <button type="submit" disabled={busy} className="btn-primary w-full md:w-auto">
            {busy ? 'Publishing…' : 'Publish to catalogue'}
          </button>
        </div>
      </form>
    </section>
  );
}

function AgencyVerification({
  agencies,
  savingAgency,
  seatHint,
  onSeatHint,
  onPatch
}: {
  agencies: CommandAgency[];
  savingAgency: string | null;
  seatHint: string | null;
  onSeatHint: (value: string | null) => void;
  onPatch: (id: string, patch: { verified?: boolean; max_seats?: number }) => void;
}) {
  return (
    <section className="rounded-[28px] border border-line bg-white p-4 md:p-6 space-y-4">
      <div>
        <h2 className="text-xl font-semibold">Agency Verification</h2>
        <p className="text-sm text-muted mt-1 tabular-nums">{agencies.length} agencies — verify / unverify and seat limits.</p>
      </div>
      {seatHint ? <p className="text-sm text-amber-800">{seatHint}</p> : null}
      <div className="grid gap-3">
        {agencies.map((agency) => (
          <article
            key={agency.id}
            className={`rounded-2xl border border-line p-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between ${
              savingAgency === agency.id ? 'opacity-50' : ''
            }`}
          >
            <div>
              <p className="font-semibold">{agency.name}</p>
              <p className="text-xs text-muted">
                {agency.city} · {agency.country} · {agency.plan_tier} · {agency.slug}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                  agency.verified ? 'bg-yield-soft text-yield' : 'bg-amber-50 text-amber-900'
                }`}
              >
                {agency.verified ? 'Verified' : 'Pending'}
              </span>
              <label className="inline-flex items-center gap-2 text-xs text-muted">
                Seats
                <input
                  key={`${agency.id}-${agency.max_seats}`}
                  type="number"
                  min={1}
                  max={100}
                  defaultValue={agency.max_seats}
                  className="input !w-20 !py-1.5 text-base tabular-nums"
                  onBlur={(event) => {
                    const next = Number(event.target.value);
                    if (!Number.isInteger(next) || next < 1 || next > 100) {
                      event.target.value = String(agency.max_seats);
                      onSeatHint('Seat limit must be a whole number from 1 to 100.');
                      return;
                    }
                    onSeatHint(null);
                    if (next !== agency.max_seats) onPatch(agency.id, { max_seats: next });
                  }}
                />
              </label>
              <button
                type="button"
                onClick={() => onPatch(agency.id, { verified: !agency.verified })}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                  agency.verified ? 'border border-line bg-white' : 'bg-[#0B0B0F] text-white'
                }`}
              >
                {agency.verified ? 'Unverify' : 'Verify'}
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
