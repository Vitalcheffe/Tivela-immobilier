'use client';

import type { CarteCopy } from './copy';
import { heatColor, tLocal, type CarteLocale, type MapZone } from './zones';

interface PlateProps {
  zones: MapZone[];
  locale: CarteLocale;
  copy: CarteCopy;
  selectedId: string | null;
  hoveredId: string | null;
  min: number;
  max: number;
  onHover: (id: string | null) => void;
  onSelect: (id: string) => void;
}

function Marker({
  zone,
  locale,
  selected,
  hovered,
  min,
  max,
  onHover,
  onSelect
}: {
  zone: MapZone;
  locale: CarteLocale;
  selected: boolean;
  hovered: boolean;
  min: number;
  max: number;
  onHover: (id: string | null) => void;
  onSelect: (id: string) => void;
}) {
  const active = selected || hovered;
  const fill = heatColor(zone.medianMadSqm, min, max);
  const label = tLocal(zone.name, locale);
  return (
    <g
      transform={`translate(${zone.x} ${zone.y})`}
      className="cursor-pointer outline-none"
      onMouseEnter={() => onHover(zone.id)}
      onMouseLeave={() => onHover(null)}
      onClick={() => onSelect(zone.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(zone.id);
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={`${label}, ${tLocal(zone.cityName, locale)}`}
      aria-pressed={selected}
    >
      <circle r="4.2" fill="transparent" />
      <circle r={active ? 3.1 : 2.35} fill={fill} opacity={0.2} />
      {selected ? <circle r="2.55" fill="none" stroke="#F7F1E4" strokeWidth="0.45" /> : null}
      <circle r={active ? 1.7 : 1.35} fill={fill} stroke="#F7F1E4" strokeWidth="0.28" />
      {hovered ? (
        <text
          y={-3.6}
          textAnchor="middle"
          fill="#F7F1E4"
          fontSize="2.4"
          fontWeight={600}
          style={{ letterSpacing: '-0.02em' }}
        >
          {label}
        </text>
      ) : null}
    </g>
  );
}

export function MoroccoPlate({ zones, locale, copy, selectedId, hoveredId, min, max, onHover, onSelect }: PlateProps) {
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" className="h-full w-full overflow-visible" role="img" aria-label={copy.moroccoPlate}>
      <defs>
        <linearGradient id="ma-sea" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#12181C" />
          <stop offset="100%" stopColor="#0B1014" />
        </linearGradient>
        <linearGradient id="ma-land" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1C1914" />
          <stop offset="100%" stopColor="#141210" />
        </linearGradient>
      </defs>
      <rect width="100" height="100" fill="url(#ma-sea)" />
      <g opacity="0.16" stroke="#C9B48A" strokeWidth="0.12">
        {Array.from({ length: 11 }, (_, i) => (
          <line key={`v${i}`} x1={8 + i * 8.4} y1="6" x2={8 + i * 8.4} y2="94" />
        ))}
        {Array.from({ length: 11 }, (_, i) => (
          <line key={`h${i}`} x1="6" y1={8 + i * 8.4} x2="94" y2={8 + i * 8.4} />
        ))}
      </g>
      <path
        d="M42 8 C52 6 64 8 70 14 C76 19 74 24 70 27 C76 30 80 36 76 41 C80 46 78 53 72 57 C74 63 70 70 64 75 C60 82 54 90 46 93 C38 95 30 90 28 82 C24 76 22 68 24 60 C22 52 24 44 28 38 C26 30 30 22 36 16 C34 12 36 9 42 8 Z"
        fill="url(#ma-land)"
        stroke="#C9B48A"
        strokeWidth="0.4"
      />
      <path d="M28 38 C22 42 20 50 22 58" fill="none" stroke="#7FA0B0" strokeWidth="0.3" opacity="0.7" />
      <text x="8" y="54" fill="#7FA0B0" fontSize="2.4" opacity="0.8">
        {copy.atlantic}
      </text>
      <text x="56" y="13.5" fill="#C9B48A" fontSize="2.1" opacity="0.7">
        {locale === 'ar' ? 'طنجة' : locale === 'en' ? 'Tangier' : 'Tanger'}
      </text>
      <text x="54" y="25.2" fill="#C9B48A" fontSize="2.1" opacity="0.7">
        {locale === 'ar' ? 'الرباط' : 'Rabat'}
      </text>
      <text x="12.5" y="34.2" fill="#C9B48A" fontSize="2.1" opacity="0.7">
        {locale === 'ar' ? 'الدار البيضاء' : 'Casablanca'}
      </text>
      <text x="64" y="52" fill="#C9B48A" fontSize="2.1" opacity="0.7">
        {locale === 'ar' ? 'مراكش' : locale === 'en' ? 'Marrakesh' : 'Marrakech'}
      </text>
      {zones.map((zone) => (
        <Marker
          key={zone.id}
          zone={zone}
          locale={locale}
          selected={selectedId === zone.id}
          hovered={hoveredId === zone.id}
          min={min}
          max={max}
          onHover={onHover}
          onSelect={onSelect}
        />
      ))}
    </svg>
  );
}

export function DubaiPlate({ zones, locale, copy, selectedId, hoveredId, min, max, onHover, onSelect }: PlateProps) {
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" className="h-full w-full overflow-visible" role="img" aria-label={copy.dubaiPlate}>
      <defs>
        <linearGradient id="ae-sea" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#10181C" />
          <stop offset="100%" stopColor="#0B1014" />
        </linearGradient>
        <linearGradient id="ae-land" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1B1814" />
          <stop offset="100%" stopColor="#12100E" />
        </linearGradient>
      </defs>
      <rect width="100" height="100" fill="url(#ae-sea)" />
      <g opacity="0.16" stroke="#C9B48A" strokeWidth="0.12">
        {Array.from({ length: 11 }, (_, i) => (
          <line key={`v${i}`} x1={8 + i * 8.4} y1="6" x2={8 + i * 8.4} y2="94" />
        ))}
        {Array.from({ length: 11 }, (_, i) => (
          <line key={`h${i}`} x1="6" y1={8 + i * 8.4} x2="94" y2={8 + i * 8.4} />
        ))}
      </g>
      <path
        d="M6 86 C16 78 26 70 34 66 C44 60 52 56 60 52 C70 46 80 40 94 34 L98 40 L98 96 L6 96 Z"
        fill="url(#ae-land)"
        stroke="#C9B48A"
        strokeWidth="0.4"
      />
      <path
        d="M20 48 C22 43 28 43 30 48 C28 51 26 54 23 56 C20 53 19 50 20 48 Z M23 45 C26 40 31 41 32 46"
        fill="#1B1814"
        stroke="#C9B48A"
        strokeWidth="0.3"
      />
      <path d="M34 66 C48 58 64 52 82 44" fill="none" stroke="#8A6A2F" strokeWidth="0.24" opacity="0.7" />
      <text x="10" y="22" fill="#7FA0B0" fontSize="2.4" opacity="0.8">
        {copy.gulf}
      </text>
      {zones.map((zone) => (
        <Marker
          key={zone.id}
          zone={zone}
          locale={locale}
          selected={selectedId === zone.id}
          hovered={hoveredId === zone.id}
          min={min}
          max={max}
          onHover={onHover}
          onSelect={onSelect}
        />
      ))}
    </svg>
  );
}
