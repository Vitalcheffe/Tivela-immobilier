'use client';

import { useRef, useState } from 'react';
import type { PlanRoom, PlanSheet } from '@/features/offplan-immersive/types';
import type { ProgrammeLocale } from '@/lib/programmes';
import { catalogueCopy } from './copy';
import { sunPathPoints } from './sun-path';

export function PlanViewer({
  locale,
  sheet,
  orientation,
  viewLabel,
  lat
}: {
  locale: ProgrammeLocale;
  sheet: PlanSheet;
  orientation?: string | null;
  viewLabel?: string | null;
  lat: number;
}) {
  const t = catalogueCopy(locale);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [furniture, setFurniture] = useState(false);
  const [hour, setHour] = useState(12);
  const drag = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  const rooms = sheet.rooms ?? [];
  const label = locale === 'ar' ? sheet.label_ar : locale === 'en' ? sheet.label_en : sheet.label_fr;
  const sun = sunPathPoints(lat);
  const north = sheet.north_deg ?? 0;

  if (!sheet.image_url && !sheet.pdf_url) return null;

  return (
    <div className="overflow-hidden rounded-[24px] border border-[#E7E3DC] bg-white">
      <div className="flex flex-wrap items-center gap-2 border-b border-[#E7E3DC] px-3 py-2">
        <button type="button" className="min-h-11 rounded-full border border-[#E7E3DC] px-3 text-sm" onClick={() => setZoom((value) => Math.min(3, value + 0.25))}>
          +
        </button>
        <button type="button" className="min-h-11 rounded-full border border-[#E7E3DC] px-3 text-sm" onClick={() => setZoom((value) => Math.max(1, value - 0.25))}>
          −
        </button>
        {sheet.furniture_url ? (
          <button type="button" className={`min-h-11 rounded-full px-3 text-sm font-semibold ${furniture ? 'bg-[#111111] text-white' : 'border border-[#E7E3DC]'}`} onClick={() => setFurniture((value) => !value)}>
            {t.furniture}
          </button>
        ) : null}
        <label className="ms-auto flex min-h-11 items-center gap-2 text-xs text-[#5C5852]">
          {t.sun}
          <input type="range" min={7} max={18} value={hour} onChange={(event) => setHour(Number(event.target.value))} />
          <span className="tabular-nums">{hour}h</span>
        </label>
      </div>
      <div
        className="relative h-[min(70vh,560px)] touch-none overflow-hidden bg-[#FAF9F6]"
        onPointerDown={(event) => {
          drag.current = { x: event.clientX, y: event.clientY, px: pan.x, py: pan.y };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          if (!drag.current) return;
          setPan({ x: drag.current.px + event.clientX - drag.current.x, y: drag.current.py + event.clientY - drag.current.y });
        }}
        onPointerUp={() => {
          drag.current = null;
        }}
      >
        <div className="absolute inset-0 origin-center" style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }}>
          {sheet.pdf_url && !sheet.image_url ? (
            <iframe src={sheet.pdf_url} title={label} className="h-full w-full" />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={sheet.image_url} alt={label} className="h-full w-full object-contain" />
          )}
          {furniture && sheet.furniture_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={sheet.furniture_url} alt="" className="pointer-events-none absolute inset-0 h-full w-full object-contain" />
          ) : null}
          {rooms.map((room) => (
            <RoomLabel key={room.id} room={room} locale={locale} />
          ))}
        </div>
        <div className="pointer-events-none absolute end-3 top-3 h-24 w-24 rounded-full border border-[#E7E3DC] bg-white/90">
          <svg viewBox="0 0 100 100" className="h-full w-full" style={{ transform: `rotate(${north}deg)` }}>
            <polygon points="50,12 44,50 56,50" fill="#111111" />
            <text x="50" y="88" textAnchor="middle" fontSize="12" fill="#111111">
              N
            </text>
            {sun.map((point) => (
              <circle key={point.hour} cx={point.x} cy={point.y} r={point.hour === hour || (hour > 15 && point.hour === 15) || (hour < 9 && point.hour === 7) ? 4 : 2} fill="#5C5852" />
            ))}
          </svg>
        </div>
      </div>
      <p className="px-4 py-3 text-xs text-[#5C5852]">
        {orientation ? `${t.orientation} ${orientation}` : ''}
        {viewLabel ? ` · ${t.view} ${viewLabel}` : ''}
      </p>
    </div>
  );
}

function RoomLabel({ room, locale }: { room: PlanRoom; locale: ProgrammeLocale }) {
  const label = locale === 'ar' ? room.label_ar : locale === 'en' ? room.label_en : room.label_fr;
  return (
    <span
      className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/90 px-2 py-1 text-[11px] font-semibold text-[#111111]"
      style={{ left: `${room.x * 100}%`, top: `${room.y * 100}%` }}
    >
      {label}
      {room.surface != null ? ` · ${room.surface} m²` : ''}
    </span>
  );
}
