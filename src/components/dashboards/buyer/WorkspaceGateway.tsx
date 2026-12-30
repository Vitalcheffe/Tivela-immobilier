'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { Link, useRouter } from '@/i18n/navigation';
import { WorkspaceShell } from '@/components/workspace-os/WorkspaceShell';
import { osCopy } from '@/components/workspace-os/copy';
import { buyerCopy } from './copy';
import { workspaceHomeForRole } from './model';

function readKnownRole(queryRole: string | null): string | null {
  if (queryRole && workspaceHomeForRole(queryRole)) return queryRole;
  if (typeof window === 'undefined') return null;
  const stored = window.localStorage.getItem('tivela-auth-role') ?? window.localStorage.getItem('tivela-role');
  return stored && workspaceHomeForRole(stored) ? stored : null;
}

export function WorkspaceGateway({ locale }: { locale: string }) {
  const copy = buyerCopy(locale);
  const os = osCopy(locale);
  const router = useRouter();
  const params = useSearchParams();
  const [ready, setReady] = useState(false);
  const [redirecting, setRedirecting] = useState(false);

  useEffect(() => {
    const role = readKnownRole(params.get('role'));
    const home = workspaceHomeForRole(role);
    if (home) {
      setRedirecting(true);
      router.replace(home);
      return;
    }
    setReady(true);
  }, [params, router]);

  if (!ready || redirecting) {
    return (
      <div className="tivela-os grid min-h-screen place-items-center text-sm" style={{ color: 'var(--os-muted)' }}>
        {copy.redirecting}
      </div>
    );
  }

  return (
    <WorkspaceShell
      locale={locale}
      roleLabel={os.dashboard}
      activeId="home"
      nav={[
        { id: 'home', label: os.dashboard, href: '/workspace' },
        { id: 'buyer', label: os.buyer, href: '/workspace/acheteur' },
        { id: 'owner', label: os.owner, href: '/workspace/proprietaire' },
        { id: 'agent', label: os.agent, href: '/workspace/agent' },
        { id: 'agency', label: os.agency, href: '/workspace/agence' }
      ]}
    >
      <p className="tivela-os-kicker">{copy.gatewayEyebrow}</p>
      <h1 className="tivela-os-title">
        {copy.gatewayBefore} <em>{copy.gatewayAccent}</em>
      </h1>
      <p className="tivela-os-lead">{copy.gatewayLead}</p>
      <div className="tivela-os-grid" style={{ marginTop: 28, gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
        {copy.personas.map((persona) => (
          <article key={persona.id} className="tivela-os-panel" style={{ padding: 0, overflow: 'hidden' }}>
            <div className="relative h-40">
              <Image src={persona.photo} alt={persona.title} fill className="object-cover" sizes="(max-width: 768px) 100vw, 33vw" />
            </div>
            <div style={{ padding: 18 }}>
              <h2 style={{ margin: 0, fontSize: 20 }}>{persona.title}</h2>
              <p className="tivela-os-lead">{persona.body}</p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14 }}>
                <Link href={persona.href} className="tivela-os-btn tivela-os-btn-ink">
                  {copy.gatewayOpen}
                </Link>
                <Link href={`/signup?role=${persona.signupRole}`} className="tivela-os-btn tivela-os-btn-ghost">
                  {copy.gatewayAccount}
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </WorkspaceShell>
  );
}
