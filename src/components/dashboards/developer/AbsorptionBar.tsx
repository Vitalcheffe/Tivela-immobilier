'use client';

import { DonutChart, GradientBars, KpiCounter, SegmentedProgress } from '@/components/workspace-os/charts';
import { osCopy } from '@/components/workspace-os/copy';
import { developerCopy } from './copy';
import { formatCompact, formatPct, type DashLocale } from './locale';
import { convertAmount, goldenVisaEntry, programKpis, type DeveloperProgram, type DisplayCurrency } from './model';
import { DevCard, DevEyebrow } from './ui';

export function AbsorptionBar({
  locale,
  programs,
  programId,
  onProgram,
  currency,
  onCurrency
}: {
  locale: DashLocale;
  programs: DeveloperProgram[];
  programId: string | null;
  onProgram: (id: string) => void;
  currency: DisplayCurrency;
  onCurrency: (c: DisplayCurrency) => void;
}) {
  const copy = developerCopy(locale);
  const os = osCopy(locale);
  const program = programs.find((p) => p.id === programId) ?? programs[0] ?? null;

  if (!program) {
    return (
      <DevCard>
        <DevEyebrow>{copy.launchEyebrow}</DevEyebrow>
        <h2 className="tivela-os-title" style={{ fontSize: 28 }}>
          {copy.absorptionEmptyTitle}
        </h2>
        <p className="tivela-os-lead">{copy.absorptionEmptyLead}</p>
      </DevCard>
    );
  }

  const kpis = programKpis(program);
  const gdvNative = kpis.gdv;
  const gdv =
    gdvNative != null && program.currency ? convertAmount(gdvNative, program.currency, currency) : null;
  const visa = goldenVisaEntry(program);

  return (
    <DevCard>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <div>
          <DevEyebrow>{copy.launchEyebrow}</DevEyebrow>
          <h2 className="tivela-os-title" style={{ fontSize: 28 }}>
            {copy.launchTitle}
          </h2>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <select className="tivela-os-input" style={{ width: 'auto' }} value={program.id} onChange={(e) => onProgram(e.target.value)}>
            {programs.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
          {(['MAD', 'AED', 'EUR'] as const).map((code) => (
            <button
              key={code}
              type="button"
              className={`tivela-os-btn ${currency === code ? 'tivela-os-btn-ink' : 'tivela-os-btn-ghost'}`}
              onClick={() => onCurrency(code)}
            >
              {code}
            </button>
          ))}
        </div>
      </div>

      <div className="tivela-os-grid" style={{ marginTop: 18, gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))' }}>
        <KpiCounter label={copy.unitsTotal} value={String(kpis.total)} hint={`${copy.formula}: units_total`} />
        <KpiCounter label={copy.sold} value={String(kpis.sold)} hint="vendus = total − disponibles" />
        <KpiCounter label={copy.available} value={String(kpis.available)} />
        <KpiCounter
          label={copy.absorption}
          value={formatPct(kpis.absorption, locale)}
          hint={copy.formulaAbsorption}
        />
      </div>

      <div className="tivela-os-grid" style={{ marginTop: 18, gridTemplateColumns: '1.1fr 0.9fr' }}>
        <div>
          <GradientBars
            emptyLabel={os.emptyChart}
            series={[
              { label: copy.sold, value: kpis.sold, hot: true },
              { label: copy.available, value: kpis.available }
            ]}
          />
          <div style={{ marginTop: 12 }}>
            <SegmentedProgress filled={Math.min(24, kpis.sold)} total={Math.min(24, Math.max(kpis.total, 1))} />
          </div>
        </div>
        <DonutChart
          emptyLabel={os.emptyChart}
          center={formatPct(kpis.absorption, locale, 0)}
          caption={copy.absorption}
          slices={[
            { label: copy.sold, value: kpis.sold, color: '#2f55ff' },
            { label: copy.available, value: kpis.available, color: '#ff5fa8' }
          ]}
        />
      </div>

      <p className="tivela-os-lead">
        {copy.gdv}: {gdv == null ? copy.priceMissing : formatCompact(gdv, currency, locale)} · {copy.formulaGdv}
      </p>
      <p className="tivela-os-lead">
        {program.city ?? '—'} · {program.zone ?? '—'} · {program.delivery ?? '—'}
        {visa == null ? '' : visa ? ` · ${copy.goldenYes}` : ` · ${copy.goldenNo}`}
      </p>
    </DevCard>
  );
}
