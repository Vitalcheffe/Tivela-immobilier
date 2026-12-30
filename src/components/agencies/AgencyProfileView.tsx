import Link from 'next/link';
import { MapPin, ShieldCheck } from 'lucide-react';
import type { PublicAgency } from '@/lib/types';
import { AgencyClaimCard } from '@/components/agencies/AgencyClaimCard';
import { AgencyContactPanel } from '@/components/agencies/AgencyContactPanel';
import { InitialsMark } from '@/components/agencies/InitialsMark';
import { agencyInitials, countryLabel, planTierLabel, type AgencyLocale } from '@/components/agencies/agency-locale';

export function AgencyProfileView({ locale, agency }: { locale: AgencyLocale; agency: PublicAgency }) {
  return (
    <div className="mx-auto max-w-[1180px] px-4 py-10 md:px-8">
      <Link href={`/${locale}/agences`} className="text-sm text-muted hover:text-ink">
        ← {locale === 'en' ? 'Agency directory' : locale === 'ar' ? 'دليل الوكالات' : 'Annuaire des agences'}
      </Link>
      <div className="mt-6 rounded-[32px] border border-line bg-white p-6 shadow-card md:p-8">
        <div className="flex items-start gap-4">
          <InitialsMark initials={agencyInitials(agency.name)} />
          <div>
            <h1 className="font-display text-4xl font-semibold tracking-tight">{agency.name}</h1>
            <p className="mt-2 flex items-center gap-1.5 text-sm text-muted">
              <MapPin size={14} />
              {agency.city} · {countryLabel(agency.country, locale)}
            </p>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          {agency.verified ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-canvas px-3 py-1 text-xs font-semibold">
              <ShieldCheck size={13} />
              {locale === 'en' ? 'Verified' : locale === 'ar' ? 'موثّق' : 'Vérifié'}
            </span>
          ) : null}
          {agency.license_number ? <span className="rounded-full bg-canvas px-3 py-1 text-xs font-semibold">{agency.license_number}</span> : null}
          {agency.plan_tier ? <span className="rounded-full bg-canvas px-3 py-1 text-xs font-semibold">{planTierLabel(agency.plan_tier)}</span> : null}
          {agency.max_seats != null ? <span className="rounded-full bg-canvas px-3 py-1 text-xs font-semibold">{agency.max_seats}</span> : null}
        </div>
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <AgencyContactPanel locale={locale} agencyName={agency.name} agencySlug={agency.slug} />
        <AgencyClaimCard locale={locale} />
      </div>
    </div>
  );
}
