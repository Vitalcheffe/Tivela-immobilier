'use client';

import { Link } from '@/i18n/navigation';
import { developerCopy } from './copy';
import type { DashLocale } from './locale';
import '@/components/workspace-os/workspace-os.css';

export function DeveloperLanding({ locale }: { locale: DashLocale }) {
  const copy = developerCopy(locale);

  return (
    <div className="tivela-os" style={{ minHeight: 'auto', background: 'transparent' }}>
      <section className="mx-auto grid max-w-[1180px] gap-8 px-4 pb-10 pt-4 md:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
        <div>
          <p className="tivela-os-kicker">{copy.landingEyebrow}</p>
          <h1 className="tivela-os-title">
            {copy.landingBefore} <em>{copy.landingAccent}</em> {copy.landingAfter}
          </h1>
          <p className="tivela-os-lead">{copy.landingLead}</p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 20 }}>
            <Link href="/workspace/promoteur" className="tivela-os-btn tivela-os-btn-ink">
              {copy.ctaWorkspace}
            </Link>
            <Link href="/signup?role=developer" className="tivela-os-btn tivela-os-btn-ghost">
              {copy.ctaSignup}
            </Link>
          </div>
        </div>
        <div className="tivela-os-panel">
          <p className="tivela-os-kicker">{copy.previewEyebrow}</p>
          <h2 className="tivela-os-title" style={{ fontSize: 28 }}>
            {copy.previewTitle}
          </h2>
          <p className="tivela-os-lead">{copy.previewLead}</p>
          <ol style={{ margin: '16px 0 0', paddingInlineStart: 18, color: 'var(--os-muted)', lineHeight: 1.8 }}>
            <li>{copy.s1}</li>
            <li>{copy.s2}</li>
            <li>{copy.s3}</li>
            <li>{copy.s4}</li>
          </ol>
        </div>
      </section>
    </div>
  );
}
