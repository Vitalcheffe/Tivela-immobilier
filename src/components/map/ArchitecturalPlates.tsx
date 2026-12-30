'use client';

import { motion } from 'framer-motion';
import type { CarteCopy } from './copy';
import { EDITORIAL_EASE } from '@/components/motion/ease';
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
  dimUnfocused?: boolean;
}

function Marker({
  zone,
  locale,
  selected,
  hovered,
  min,
  max,
  dimmed,
  onHover,
  onSelect
}: {
  zone: MapZone;
  locale: CarteLocale;
  selected: boolean;
  hovered: boolean;
  min: number;
  max: number;
  dimmed: boolean;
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
      opacity={dimmed ? 0.28 : 1}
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
      <circle r="2.2" fill="transparent" />
      {selected ? (
        <motion.circle
          r="2.55"
          fill="none"
          stroke="#3B5BFF"
          strokeWidth="0.42"
          pointerEvents="none"
          initial={{ scale: 0.7, opacity: 0.2 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
        />
      ) : null}
      <circle r={active ? 1.75 : 1.35} fill={fill} stroke="#FFFFFF" strokeWidth="0.38" pointerEvents="none" />
      {hovered ? (
        <text
          y={-3.4}
          textAnchor="middle"
          fill="#121216"
          fontSize="2.5"
          fontWeight={600}
          pointerEvents="none"
          style={{ letterSpacing: '-0.02em' }}
        >
          {label}
        </text>
      ) : null}
    </g>
  );
}

function Grid() {
  return (
    <g opacity="0.18" stroke="#3B5BFF" strokeWidth="0.1">
      {Array.from({ length: 11 }, (_, i) => (
        <line key={`v${i}`} x1={8 + i * 8.4} y1="6" x2={8 + i * 8.4} y2="94" />
      ))}
      {Array.from({ length: 11 }, (_, i) => (
        <line key={`h${i}`} x1="6" y1={8 + i * 8.4} x2="94" y2={8 + i * 8.4} />
      ))}
    </g>
  );
}

export function MoroccoPlate({
  zones,
  locale,
  copy,
  selectedId,
  hoveredId,
  min,
  max,
  onHover,
  onSelect,
  dimUnfocused = false
}: PlateProps) {
  const visibleIds = new Set(zones.map((z) => z.id));
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" className="h-full w-full overflow-visible" role="img" aria-label={copy.moroccoPlate}>
      <defs>
        <linearGradient id="ma-sea" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#E8F1FF" />
          <stop offset="100%" stopColor="#F5F5F7" />
        </linearGradient>
        <linearGradient id="ma-land" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFcf7" />
          <stop offset="100%" stopColor="#F3EEE4" />
        </linearGradient>
      </defs>
      <rect width="100" height="100" rx="4" fill="url(#ma-sea)" />
      <Grid />
      <path
        d="M48.2 7.4 C54 6.6 61.5 7.8 66.8 11.2 C70.4 13.6 71.6 16.8 69.2 19.4 C73.8 21.2 76.6 25.4 74.2 29.2 C78.4 32.6 79.2 38.4 75.6 42.2 C79.2 46.8 77.4 53.2 72.2 56.6 C74.6 62.4 71.2 69.2 65.4 73.6 C61.8 79.8 56.2 87.4 48.6 91.2 C41.2 94.6 33.4 91.8 30.6 85.2 C26.4 80.4 24.2 73.6 25.6 66.8 C22.8 60.4 23.6 53.2 27.4 47.6 C24.8 41.2 27.2 34.4 32.4 29.8 C30.2 24.6 33.6 18.8 39.4 15.2 C38.2 11.4 42.6 8.2 48.2 7.4 Z"
        fill="url(#ma-land)"
        stroke="#121216"
        strokeWidth="0.38"
      />
      <path d="M27.4 47.6 C21.6 51.4 19.8 58.6 22.2 65.4" fill="none" stroke="#7BA3C9" strokeWidth="0.32" opacity="0.85" />
      <text x="8.2" y="56" fill="#5B7C99" fontSize="2.6" opacity="0.9">
        {copy.atlantic}
      </text>
      <text x="57.4" y="12.4" fill="#5B7C99" fontSize="2.35" opacity="0.85">
        {copy.mediterranean}
      </text>
      <text x="57.2" y="16.6" fill="#3B5BFF" fontSize="2.35" opacity="0.85">
        {locale === 'ar' ? 'طنجة' : locale === 'en' ? 'Tangier' : 'Tanger'}
      </text>
      <text x="54.6" y="25.6" fill="#3B5BFF" fontSize="2.35" opacity="0.85">
        {locale === 'ar' ? 'الرباط' : 'Rabat'}
      </text>
      <text x="11.6" y="34.6" fill="#3B5BFF" fontSize="2.35" opacity="0.85">
        {locale === 'ar' ? 'الدار البيضاء' : 'Casablanca'}
      </text>
      <text x="66.8" y="50.2" fill="#3B5BFF" fontSize="2.35" opacity="0.85">
        {locale === 'ar' ? 'مراكش' : locale === 'en' ? 'Marrakesh' : 'Marrakech'}
      </text>
      <text x="15.8" y="82.8" fill="#3B5BFF" fontSize="2.35" opacity="0.85">
        {locale === 'ar' ? 'أكادير' : 'Agadir'}
      </text>
      {[...zones]
        .sort((a, b) => Number(selectedId === a.id) - Number(selectedId === b.id))
        .map((zone) => (
          <Marker
            key={zone.id}
            zone={zone}
            locale={locale}
            selected={selectedId === zone.id}
            hovered={hoveredId === zone.id}
            min={min}
            max={max}
            dimmed={dimUnfocused && !visibleIds.has(zone.id)}
            onHover={onHover}
            onSelect={onSelect}
          />
        ))}
    </svg>
  );
}

export function UaePlate({
  zones,
  locale,
  copy,
  selectedId,
  hoveredId,
  min,
  max,
  onHover,
  onSelect,
  dimUnfocused = false
}: PlateProps) {
  const visibleIds = new Set(zones.map((z) => z.id));
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" className="h-full w-full overflow-visible" role="img" aria-label={copy.uaePlate}>
      <defs>
        <linearGradient id="ae-sea" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#E4F4F2" />
          <stop offset="100%" stopColor="#F5F5F7" />
        </linearGradient>
        <linearGradient id="ae-land" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFCF7" />
          <stop offset="100%" stopColor="#F4EFE4" />
        </linearGradient>
      </defs>
      <rect width="100" height="100" rx="4" fill="url(#ae-sea)" />
      <Grid />
      <path
        d="M10.4 76.8 C16.2 70.4 22.6 64.8 29.8 61.2 C36.4 57.8 42.2 55.4 48.6 52.2 C54.2 49.4 58.4 45.6 63.2 40.8 C67.6 36.4 71.8 31.2 77.4 26.4 C81.6 22.8 86.8 19.6 92.2 17.2 L96.4 22.6 C93.2 28.4 90.4 35.2 87.6 42.8 C84.2 52.6 80.4 62.4 73.2 70.6 C66.4 78.4 56.8 84.6 45.6 87.8 C33.8 91.2 21.4 88.6 12.8 82.4 C10.6 80.6 9.6 78.6 10.4 76.8 Z"
        fill="url(#ae-land)"
        stroke="#121216"
        strokeWidth="0.38"
      />
      <text x="10.4" y="22.4" fill="#3D7A74" fontSize="2.6" opacity="0.9">
        {copy.gulf}
      </text>
      <text x="8.8" y="73.6" fill="#3B5BFF" fontSize="2.35" opacity="0.85">
        {locale === 'ar' ? 'أبوظبي' : 'Abu Dhabi'}
      </text>
      <text x="49.4" y="64.6" fill="#3B5BFF" fontSize="2.35" opacity="0.85">
        {locale === 'ar' ? 'دبي' : locale === 'en' ? 'Dubai' : 'Dubaï'}
      </text>
      <text x="64.8" y="37.2" fill="#3B5BFF" fontSize="2.35" opacity="0.85">
        {locale === 'ar' ? 'الشارقة' : locale === 'en' ? 'Sharjah' : 'Charjah'}
      </text>
      <text x="76.6" y="22.6" fill="#3B5BFF" fontSize="2.35" opacity="0.85">
        {locale === 'ar' ? 'رأس الخيمة' : 'RAK'}
      </text>
      {[...zones]
        .sort((a, b) => Number(selectedId === a.id) - Number(selectedId === b.id))
        .map((zone) => (
          <Marker
            key={zone.id}
            zone={zone}
            locale={locale}
            selected={selectedId === zone.id}
            hovered={hoveredId === zone.id}
            min={min}
            max={max}
            dimmed={dimUnfocused && !visibleIds.has(zone.id)}
            onHover={onHover}
            onSelect={onSelect}
          />
        ))}
    </svg>
  );
}

/** @deprecated Use UaePlate — kept so older imports keep compiling. */
export function DubaiPlate(props: PlateProps) {
  return <UaePlate {...props} />;
}
