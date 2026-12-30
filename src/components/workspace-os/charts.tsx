'use client';

import { useMemo, useState } from 'react';

export type PeriodId = '7' | '30' | '90';

export function PeriodSwitch({
  value,
  onChange,
  labels
}: {
  value: PeriodId;
  onChange: (next: PeriodId) => void;
  labels: { d7: string; d30: string; d90: string };
}) {
  const items: { id: PeriodId; label: string }[] = [
    { id: '7', label: labels.d7 },
    { id: '30', label: labels.d30 },
    { id: '90', label: labels.d90 }
  ];
  return (
    <div className="tivela-os-period" role="tablist" aria-label="Period">
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          role="tab"
          aria-selected={value === item.id}
          className={value === item.id ? 'is-active' : ''}
          onClick={() => onChange(item.id)}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

export function KpiCounter({
  label,
  value,
  hint,
  delta
}: {
  label: string;
  value: string;
  hint?: string;
  delta?: string | null;
}) {
  return (
    <div>
      <p className="tivela-os-kicker">{label}</p>
      <p className="tivela-os-kpi" style={{ marginTop: 10 }}>
        {value}
      </p>
      <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
        {delta ? <span className="tivela-os-chip tivela-os-chip-green">{delta}</span> : null}
        {hint ? <span style={{ color: 'var(--os-muted)', fontSize: 12 }}>{hint}</span> : null}
      </div>
    </div>
  );
}

export function GradientBars({
  series,
  emptyLabel
}: {
  series: { label: string; value: number; hot?: boolean }[];
  emptyLabel: string;
}) {
  const max = Math.max(...series.map((s) => s.value), 0);
  const [tip, setTip] = useState<string | null>(null);
  if (series.length === 0 || max <= 0) {
    return <p style={{ color: 'var(--os-muted)', fontSize: 13 }}>{emptyLabel}</p>;
  }
  return (
    <div>
      <div className="tivela-os-bars" role="img" aria-label="Bar chart">
        {series.map((item) => (
          <button
            key={item.label}
            type="button"
            className={`tivela-os-bar${item.hot ? ' is-hot' : ''}`}
            style={{ height: `${Math.max(8, (item.value / max) * 100)}%` }}
            onMouseEnter={() => setTip(`${item.label}: ${item.value}`)}
            onFocus={() => setTip(`${item.label}: ${item.value}`)}
            onMouseLeave={() => setTip(null)}
            onBlur={() => setTip(null)}
            aria-label={`${item.label} ${item.value}`}
          />
        ))}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, gap: 6 }}>
        {series.map((item) => (
          <span key={item.label} style={{ flex: 1, textAlign: 'center', fontSize: 11, color: 'var(--os-muted)' }}>
            {item.label}
          </span>
        ))}
      </div>
      {tip ? (
        <p className="tivela-os-chip" style={{ marginTop: 10 }}>
          {tip}
        </p>
      ) : null}
    </div>
  );
}

export function HorizontalBars({
  series,
  emptyLabel,
  unit
}: {
  series: { label: string; value: number; hint?: string; hot?: boolean }[];
  emptyLabel: string;
  unit?: string;
}) {
  const max = Math.max(...series.map((s) => s.value), 0);
  if (series.length === 0 || max <= 0) {
    return <p style={{ color: 'var(--os-muted)', fontSize: 13 }}>{emptyLabel}</p>;
  }
  return (
    <ul className="tivela-os-hbars">
      {series.map((item) => (
        <li key={item.label}>
          <div className="tivela-os-hbar-meta">
            <span>{item.label}</span>
            <strong>
              {item.value.toLocaleString()}
              {unit ? ` ${unit}` : ''}
            </strong>
          </div>
          <div className="tivela-os-hbar-track">
            <span
              className={`tivela-os-hbar-fill${item.hot ? ' is-hot' : ''}`}
              style={{ width: `${Math.max(6, (item.value / max) * 100)}%` }}
            />
          </div>
          {item.hint ? <small>{item.hint}</small> : null}
        </li>
      ))}
    </ul>
  );
}

export function TrendLine({
  points,
  emptyLabel
}: {
  points: number[];
  emptyLabel: string;
}) {
  const path = useMemo(() => {
    if (points.length < 2) return '';
    const max = Math.max(...points, 1);
    const min = Math.min(...points, 0);
    const span = Math.max(max - min, 1);
    return points
      .map((value, index) => {
        const x = (index / (points.length - 1)) * 100;
        const y = 36 - ((value - min) / span) * 28;
        return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
      })
      .join(' ');
  }, [points]);
  if (points.length < 2) return <p style={{ color: 'var(--os-muted)', fontSize: 13 }}>{emptyLabel}</p>;
  return (
    <svg viewBox="0 0 100 40" width="100%" height="72" aria-hidden="true">
      <path d={path} fill="none" stroke="#ff5fa8" strokeWidth="1.6" strokeDasharray="3 2" />
    </svg>
  );
}

export function DonutChart({
  slices,
  center,
  caption,
  emptyLabel
}: {
  slices: { label: string; value: number; color: string }[];
  center: string;
  caption: string;
  emptyLabel: string;
}) {
  const total = slices.reduce((sum, slice) => sum + slice.value, 0);
  if (total <= 0) return <p style={{ color: 'var(--os-muted)', fontSize: 13 }}>{emptyLabel}</p>;
  let offset = 0;
  const radius = 42;
  const circ = 2 * Math.PI * radius;
  return (
    <div style={{ display: 'flex', gap: 18, alignItems: 'center', flexWrap: 'wrap' }}>
      <svg viewBox="0 0 120 120" width="148" height="148" role="img" aria-label={caption}>
        {slices.map((slice) => {
          const length = (slice.value / total) * circ;
          const node = (
            <circle
              key={slice.label}
              cx="60"
              cy="60"
              r={radius}
              fill="none"
              stroke={slice.color}
              strokeWidth="14"
              strokeDasharray={`${length} ${circ - length}`}
              strokeDashoffset={-offset}
              transform="rotate(-90 60 60)"
            />
          );
          offset += length;
          return node;
        })}
        <text x="60" y="58" textAnchor="middle" fontSize={center.length > 7 ? 11 : 18} fontWeight="700" fill="#111114">
          {center}
        </text>
        <text x="60" y="74" textAnchor="middle" fontSize="8" fill="#8a8f98">
          {caption}
        </text>
      </svg>
      <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 8 }}>
        {slices.map((slice) => (
          <li key={slice.label} style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 13 }}>
            <span style={{ width: 10, height: 10, borderRadius: 99, background: slice.color }} />
            <span>
              {slice.label} · {Math.round((slice.value / total) * 100)}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function HatchedRange({
  series,
  emptyLabel
}: {
  series: { label: string; a: number; b: number }[];
  emptyLabel: string;
}) {
  const max = Math.max(...series.flatMap((s) => [s.a, s.b]), 0);
  if (series.length === 0 || max <= 0) {
    return <p style={{ color: 'var(--os-muted)', fontSize: 13 }}>{emptyLabel}</p>;
  }
  const w = 320;
  const h = 140;
  const step = w / Math.max(series.length - 1, 1);
  const y = (value: number) => h - 16 - (value / max) * (h - 32);
  const top = series.map((s, i) => `${i === 0 ? 'M' : 'L'} ${i * step} ${y(s.a)}`).join(' ');
  const bot = [...series]
    .reverse()
    .map((s, i) => `L ${ (series.length - 1 - i) * step} ${y(s.b)}`)
    .join(' ');
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" height="160" role="img" aria-label="Range chart">
      <defs>
        <pattern id="os-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="8" height="8" fill="rgba(255,95,168,0.12)" />
          <path d="M0 0 H8" stroke="#ff5fa8" strokeWidth="2" />
        </pattern>
      </defs>
      <path d={`${top} ${bot} Z`} fill="url(#os-hatch)" />
      <path d={top} fill="none" stroke="#2f55ff" strokeWidth="2" />
      {series.map((s, i) => (
        <text key={s.label} x={i * step} y={h - 2} fontSize="10" fill="#8a8f98">
          {s.label}
        </text>
      ))}
    </svg>
  );
}

export function SegmentedProgress({
  filled,
  total,
  tone = 'green'
}: {
  filled: number;
  total: number;
  tone?: 'green' | 'cobalt' | 'pink';
}) {
  const color = tone === 'cobalt' ? '#2f55ff' : tone === 'pink' ? '#ff5fa8' : '#3ccb7f';
  const count = Math.max(total, 1);
  return (
    <div className="tivela-os-seg" aria-hidden="true">
      {Array.from({ length: count }).map((_, index) => (
        <span key={index} style={{ background: index < filled ? color : '#e6e9ef' }} />
      ))}
    </div>
  );
}

export function bucketByDay(dates: string[], days: number): { label: string; value: number }[] {
  const now = Date.now();
  const buckets = Array.from({ length: days }, (_, index) => {
    const date = new Date(now - (days - 1 - index) * 86400000);
    return { key: date.toISOString().slice(0, 10), label: date.toLocaleDateString(undefined, { weekday: days <= 7 ? 'short' : undefined, day: days > 7 ? 'numeric' : undefined }), value: 0 };
  });
  for (const raw of dates) {
    const key = raw.slice(0, 10);
    const bucket = buckets.find((item) => item.key === key);
    if (bucket) bucket.value += 1;
  }
  if (days > 14) {
    const grouped: { label: string; value: number }[] = [];
    for (let i = 0; i < buckets.length; i += 7) {
      const slice = buckets.slice(i, i + 7);
      grouped.push({ label: slice[0]?.label ?? '', value: slice.reduce((sum, item) => sum + item.value, 0) });
    }
    return grouped;
  }
  return buckets.map(({ label, value }) => ({ label, value }));
}
