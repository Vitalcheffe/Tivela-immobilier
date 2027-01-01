'use client';

import { useState } from 'react';
import { immersiveDeskFetch } from '@/features/offplan-immersive/client';
import type { ImmersiveLocale, PlanRoom, PlanSheet } from '@/features/offplan-immersive/types';

export function RoomAnnotator({
  locale,
  projectId,
  sheets,
  onSaved
}: {
  locale: ImmersiveLocale;
  projectId: string;
  sheets: PlanSheet[];
  onSaved: () => void;
}) {
  const floors = sheets.filter((sheet) => sheet.kind === 'floor');
  const [sheetId, setSheetId] = useState(floors[0]?.id ?? '');
  const sheet = floors.find((item) => item.id === sheetId) ?? floors[0];
  const [rooms, setRooms] = useState<PlanRoom[]>(sheet?.rooms ?? []);
  const [label, setLabel] = useState('');
  const [surface, setSurface] = useState('');

  if (!sheet) return null;

  return (
    <div className="mt-4 rounded-[24px] border border-[#E7E3DC] bg-[#FAF9F6] p-4">
      <p className="text-sm font-semibold">{locale === 'en' ? 'Room annotation' : locale === 'ar' ? 'تسمية الغرف' : 'Annotation des pièces'}</p>
      <select
        value={sheet.id}
        onChange={(event) => {
          const next = floors.find((item) => item.id === event.target.value);
          setSheetId(event.target.value);
          setRooms(next?.rooms ?? []);
        }}
        className="mt-2 w-full rounded-2xl border border-[#E7E3DC] bg-white px-3 py-2 text-sm"
      >
        {floors.map((item) => (
          <option key={item.id} value={item.id}>
            {item.label_fr || item.floor_label || item.id}
          </option>
        ))}
      </select>
      <div className="relative mt-3 overflow-hidden rounded-[20px] border border-[#E7E3DC] bg-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={sheet.image_url} alt="" className="block h-auto w-full" />
        <button
          type="button"
          className="absolute inset-0"
          onClick={(event) => {
            if (!label.trim()) return;
            const rect = event.currentTarget.getBoundingClientRect();
            const room: PlanRoom = {
              id: `room-${Date.now()}`,
              label_fr: label.trim(),
              label_en: label.trim(),
              label_ar: label.trim(),
              surface: Number(surface) || null,
              x: (event.clientX - rect.left) / rect.width,
              y: (event.clientY - rect.top) / rect.height
            };
            setRooms((prev) => [...prev, room]);
          }}
        />
        {rooms.map((room) => (
          <span key={room.id} className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-white px-2 py-1 text-[11px] font-semibold" style={{ left: `${room.x * 100}%`, top: `${room.y * 100}%` }}>
            {room.label_fr}
          </span>
        ))}
      </div>
      <div className="mt-3 grid gap-2 md:grid-cols-3">
        <input value={label} onChange={(event) => setLabel(event.target.value)} placeholder={locale === 'en' ? 'Room name' : 'Nom de la pièce'} className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
        <input value={surface} onChange={(event) => setSurface(event.target.value)} placeholder="m²" className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
        <button
          type="button"
          className="rounded-full bg-[#111111] px-4 py-2 text-sm font-semibold text-white"
          onClick={() => {
            void immersiveDeskFetch(`/api/workspace/offplan-immersive/${projectId}`, {
              method: 'PATCH',
              body: JSON.stringify({ action: 'rooms', sheetId: sheet.id, rooms, north_deg: sheet.north_deg ?? 0, furniture_url: sheet.furniture_url ?? null })
            }).then(() => onSaved());
          }}
        >
          {locale === 'en' ? 'Save rooms' : locale === 'ar' ? 'حفظ الغرف' : 'Enregistrer les pièces'}
        </button>
      </div>
    </div>
  );
}
