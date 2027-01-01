'use client';

import { useState } from 'react';
import { immersiveDeskFetch } from '@/features/offplan-immersive/client';
import { isUsablePolygon, svgPoints } from '@/features/offplan-immersive/polygon';
import type { ImmersiveLocale, PlanPoint, PlanSheet } from '@/features/offplan-immersive/types';

export function HotspotEditor({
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
  const masters = sheets.filter((sheet) => sheet.kind === 'masterplan');
  const sheet = masters[0];
  const [draft, setDraft] = useState<PlanPoint[]>([]);
  const [label, setLabel] = useState('');
  const [kind, setKind] = useState<'building' | 'phase'>('building');
  const [floor, setFloor] = useState('');

  if (!sheet) return null;

  return (
    <div className="mt-4 rounded-[24px] border border-[#E7E3DC] bg-[#FAF9F6] p-4">
      <p className="text-sm font-semibold">{locale === 'en' ? 'Masterplan hotspots' : locale === 'ar' ? 'نقاط المخطط العام' : 'Hotspots du masterplan'}</p>
      <div className="relative mt-3 overflow-hidden rounded-[20px] border border-[#E7E3DC] bg-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={sheet.image_url} alt="" className="block h-auto w-full" />
        <svg
          viewBox="0 0 1000 1000"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full cursor-crosshair"
          onClick={(event) => {
            const rect = event.currentTarget.getBoundingClientRect();
            setDraft((prev) => [...prev, { x: (event.clientX - rect.left) / rect.width, y: (event.clientY - rect.top) / rect.height }]);
          }}
        >
          {draft.length > 0 ? <polyline points={svgPoints(draft, 1000, 1000)} fill="rgba(17,17,17,0.12)" stroke="#111111" strokeWidth={4} /> : null}
        </svg>
      </div>
      <div className="mt-3 grid gap-2 md:grid-cols-4">
        <input value={label} onChange={(event) => setLabel(event.target.value)} placeholder={locale === 'en' ? 'Building or phase' : 'Bâtiment ou phase'} className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
        <select value={kind} onChange={(event) => setKind(event.target.value as 'building' | 'phase')} className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm">
          <option value="building">{locale === 'en' ? 'Building' : 'Bâtiment'}</option>
          <option value="phase">Phase</option>
        </select>
        <input value={floor} onChange={(event) => setFloor(event.target.value)} placeholder={locale === 'en' ? 'Floor filter' : 'Étage'} className="rounded-2xl border border-[#E7E3DC] px-3 py-2 text-sm" />
        <button
          type="button"
          disabled={!label.trim() || !isUsablePolygon(draft)}
          className="rounded-full bg-[#111111] px-4 py-2 text-sm font-semibold text-white disabled:opacity-40"
          onClick={() => {
            void immersiveDeskFetch(`/api/workspace/offplan-immersive/${projectId}`, {
              method: 'PATCH',
              body: JSON.stringify({
                action: 'hotspot',
                sheetId: sheet.id,
                kind,
                label_fr: label.trim(),
                polygon: draft,
                target_floor_label: floor.trim() || null,
                building_label: label.trim()
              })
            }).then(() => {
              setDraft([]);
              onSaved();
            });
          }}
        >
          {locale === 'en' ? 'Save hotspot' : locale === 'ar' ? 'حفظ النقطة' : 'Enregistrer le hotspot'}
        </button>
      </div>
    </div>
  );
}
