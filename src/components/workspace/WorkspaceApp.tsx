'use client';

import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { TivelaMark } from '@/components/brand/TivelaLogo';
import { Link, usePathname, useRouter } from '@/i18n/navigation';
import {
  DEMO_DEALS,
  ROLE_LABELS,
  dealsForMarket,
  isWorkspaceRole,
  loc,
  previewRole,
  type DealStage,
  type MarketFilter,
  type WorkspaceDeal,
  type WorkspaceRole
} from '@/lib/workspace-demo';
import { AgencyTeamView } from './AgencyTeamView';
import { DealDetailDrawer } from './DealDetailDrawer';
import { DealsKanban } from './DealsKanban';
import { DeveloperProjectsView } from './DeveloperProjectsView';
import { SellerMandatesView } from './SellerMandatesView';
import { WorkspaceAnalytics } from './WorkspaceAnalytics';
import { UpgradeModal, type UpgradeIntent } from '@/components/pricing/UpgradeModal';
import { tWorkspace } from './copy';

type WorkspaceTab = 'pipeline' | 'mandates' | 'team' | 'developer';

const PREVIEW_ROLES: Exclude<WorkspaceRole, 'buyer'>[] = ['seller', 'agent', 'agency', 'developer'];

function tabFromPath(pathname: string): WorkspaceTab {
  const section = pathname.split('/workspace')[1] || '';
  if (section.startsWith('/mandates')) return 'mandates';
  if (section.startsWith('/team')) return 'team';
  if (section.startsWith('/developer') || section.startsWith('/promoteurs')) return 'developer';
  return 'pipeline';
}

function defaultTab(role: WorkspaceRole): WorkspaceTab {
  const preview = previewRole(role);
  if (preview === 'seller') return 'mandates';
  if (preview === 'agency') return 'team';
  if (preview === 'developer') return 'developer';
  return 'pipeline';
}

function hrefFor(tab: WorkspaceTab): '/workspace' | '/workspace/mandates' | '/workspace/team' | '/workspace/developer' {
  if (tab === 'mandates') return '/workspace/mandates';
  if (tab === 'team') return '/workspace/team';
  if (tab === 'developer') return '/workspace/developer';
  return '/workspace';
}

export function WorkspaceApp({ locale }: { locale: string }) {
  const copy = tWorkspace(locale);
  const pathname = usePathname();
  const router = useRouter();
  const params = useSearchParams();
  const [role, setRole] = useState<WorkspaceRole>('agency');
  const [market, setMarket] = useState<MarketFilter>('all');
  const [query, setQuery] = useState('');
  const [deals, setDeals] = useState<WorkspaceDeal[]>(DEMO_DEALS);
  const [open, setOpen] = useState<WorkspaceDeal | null>(null);
  const [mandateAccepted, setMandateAccepted] = useState(false);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const upgradeIntent: UpgradeIntent = { plan: 'agence_pro', interval: 'monthly', currency: 'MAD' };

  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const prevHtml = html.style.overflowX;
    const prevBody = body.style.overflowX;
    html.style.overflowX = 'clip';
    body.style.overflowX = 'clip';
    return () => {
      html.style.overflowX = prevHtml;
      body.style.overflowX = prevBody;
    };
  }, []);

  useEffect(() => {
    const q = params.get('role');
    const saved = window.localStorage.getItem('tivela-role');
    if (isWorkspaceRole(q)) {
      setRole(q);
      window.localStorage.setItem('tivela-role', q);
    } else if (isWorkspaceRole(saved)) {
      setRole(saved);
    }
    if (window.localStorage.getItem('tivela-mandate-M-BSK-01') === 'accepted') {
      setMandateAccepted(true);
      setDeals((prev) => prev.map((d) => (d.listingId === 'M-BSK-01' ? { ...d, mandateAccepted: true } : d)));
    }
  }, [params]);

  const tab = tabFromPath(pathname);
  const preview = previewRole(role);

  const visibleDeals = useMemo(() => {
    const scoped = dealsForMarket(deals, market);
    const q = query.trim().toLowerCase();
    if (!q) return scoped;
    return scoped.filter((d) => {
      const hay = `${d.id} ${loc(d.title, locale)} ${d.zone} ${d.agent.name}`.toLowerCase();
      return hay.includes(q);
    });
  }, [deals, market, query, locale]);

  function move(id: string, stage: DealStage) {
    setDeals((prev) => prev.map((d) => (d.id === id ? { ...d, stage } : d)));
    setOpen((cur) => (cur && cur.id === id ? { ...cur, stage } : cur));
  }

  function patch(id: string, next: Partial<WorkspaceDeal>) {
    setDeals((prev) => prev.map((d) => (d.id === id ? { ...d, ...next } : d)));
    setOpen((cur) => (cur && cur.id === id ? { ...cur, ...next } : cur));
  }

  function acceptListingMandate() {
    setMandateAccepted(true);
    window.localStorage.setItem('tivela-mandate-M-BSK-01', 'accepted');
    setDeals((prev) => prev.map((d) => (d.listingId === 'M-BSK-01' ? { ...d, mandateAccepted: true } : d)));
    setOpen((cur) => (cur && cur.listingId === 'M-BSK-01' ? { ...cur, mandateAccepted: true } : cur));
  }

  function switchRole(next: Exclude<WorkspaceRole, 'buyer'>) {
    setRole(next);
    window.localStorage.setItem('tivela-role', next);
    router.push(hrefFor(defaultTab(next)));
  }

  const tabs: { id: WorkspaceTab; label: string }[] = [
    { id: 'pipeline', label: copy.pipeline },
    { id: 'mandates', label: copy.mandates },
    { id: 'team', label: copy.team },
    { id: 'developer', label: copy.developers }
  ];

  return (
    <div className="min-h-screen w-full max-w-[100vw] overflow-x-hidden bg-[#F4F3EF] text-[#0A0A0A]">
      <div className="border-b border-[#E7E5E4] bg-white">
        <div className="mx-auto flex w-full max-w-[1600px] flex-wrap items-center gap-3 px-4 py-3 md:px-6">
          <Link href="/" className="flex items-center gap-2">
            <TivelaMark className="h-7 w-7" />
            <span className="text-sm font-semibold tracking-[0.18em]">TIVELA</span>
          </Link>
          <span className="hidden text-stone-300 md:inline">/</span>
          <span className="text-sm text-stone-500">{copy.workspace}</span>
          <div className="ms-auto flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-[#E7E5E4] bg-[#FAFAFA] px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-stone-500">
              {copy.demo} · {loc(ROLE_LABELS[preview], locale)}
            </span>
            <button
              type="button"
              onClick={() => setUpgradeOpen(true)}
              className="rounded-lg bg-[#0A0A0A] px-3 py-1.5 text-xs font-semibold text-white"
            >
              {copy.upgrade}
            </button>
            <Link href="/tarifs" className="rounded-lg border border-[#E7E5E4] px-3 py-1.5 text-xs font-medium hover:border-[#0A0A0A]">
              {copy.pricing}
            </Link>
            <Link href="/" className="rounded-lg border border-[#E7E5E4] px-3 py-1.5 text-xs font-medium hover:border-[#0A0A0A]">
              {copy.back}
            </Link>
          </div>
        </div>

        <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-3 px-4 pb-4 md:px-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-stone-500">{copy.preview}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {PREVIEW_ROLES.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => switchRole(r)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                    preview === r ? 'border-[#0A0A0A] bg-[#0A0A0A] text-white' : 'border-[#E7E5E4] bg-white text-stone-600 hover:border-[#0A0A0A]'
                  }`}
                >
                  {loc(ROLE_LABELS[r], locale)}
                </button>
              ))}
            </div>
          </div>

          {tab === 'pipeline' || tab === 'developer' ? (
            <div className="flex flex-wrap items-center gap-2">
              {tab === 'pipeline' ? (
                <input
                  className="min-w-[220px] flex-1 rounded-lg border border-[#E7E5E4] bg-[#FAFAFA] px-3 py-2 text-sm placeholder:text-stone-400"
                  placeholder={copy.search}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              ) : null}
              <select
                className="rounded-lg border border-[#E7E5E4] bg-white px-3 py-2 text-sm"
                value={market}
                onChange={(e) => setMarket(e.target.value as MarketFilter)}
              >
                <option value="all">{copy.allMarkets}</option>
                <option value="ma">{copy.morocco}</option>
                <option value="ae">{copy.uae}</option>
              </select>
            </div>
          ) : null}

          <nav className="flex gap-1 overflow-x-auto">
            {tabs.map((item) => (
              <Link
                key={item.id}
                href={hrefFor(item.id)}
                className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                  tab === item.id ? 'bg-[#0A0A0A] text-white' : 'text-stone-600 hover:bg-[#FAFAFA]'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>

      <div className="mx-auto w-full min-w-0 max-w-[1600px] px-4 py-6 md:px-6">
        {tab === 'pipeline' ? (
          <>
            <DealsKanban deals={visibleDeals} locale={locale} onOpen={setOpen} onMove={move} />
            <WorkspaceAnalytics deals={visibleDeals} locale={locale} />
          </>
        ) : null}
        {tab === 'mandates' ? (
          <SellerMandatesView locale={locale} mandateAccepted={mandateAccepted} onAcceptMandate={acceptListingMandate} />
        ) : null}
        {tab === 'team' ? <AgencyTeamView locale={locale} /> : null}
        {tab === 'developer' ? <DeveloperProjectsView locale={locale} market={market} /> : null}
      </div>

      <DealDetailDrawer
        deal={open}
        locale={locale}
        onClose={() => setOpen(null)}
        onMove={move}
        onPatch={patch}
        onUpgrade={() => setUpgradeOpen(true)}
      />
      <UpgradeModal open={upgradeOpen} intent={upgradeOpen ? upgradeIntent : null} onClose={() => setUpgradeOpen(false)} />
    </div>
  );
}
