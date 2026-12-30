'use client';

import { Link } from '@/i18n/navigation';
import { developerCopy } from './copy';
import type { DashLocale } from './locale';
import { DevCard, DevEyebrow } from './ui';

export function BrokerPool({ locale }: { locale: DashLocale }) {
  const copy = developerCopy(locale);
  return (
    <DevCard>
      <DevEyebrow>{copy.brokersEyebrow}</DevEyebrow>
      <h2 className="tivela-os-title" style={{ fontSize: 28 }}>
        {copy.brokersTitle}
      </h2>
      <p className="tivela-os-lead">{copy.brokersLead}</p>
      <div className="tivela-os-empty" style={{ marginTop: 16 }}>
        <p className="tivela-os-lead" style={{ marginInline: 'auto' }}>
          {copy.brokersEmpty}
        </p>
        <Link href="/agences" className="tivela-os-btn tivela-os-btn-ink" style={{ marginTop: 16 }}>
          {copy.brokersInvite}
        </Link>
      </div>
    </DevCard>
  );
}
