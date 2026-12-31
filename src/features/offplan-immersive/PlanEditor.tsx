'use client';

import { useMemo, useState } from 'react';
import { immersiveDeskFetch } from './client';
import { isUsablePolygon, svgPoints } from './polygon';
import { lotStatusFill, lotStatusStroke } from './status';
import type { ImmersiveLocale, PlanPoint, PlanSheet, PlanZone, ProgrammeLot } from './types';

export function PlanEditor({
  locale,
  projectId,
  sheets,
  zones,
  lots,
  onSaved
}: {
  locale: ImmersiveLocale;
  projectId: string;
  sheets: PlanSheet[];
  zones: PlanZone[];
  lots: ProgrammeLot[];
  onSaved: () => void;
}) {
  const [sheetId, setSheetId] = useState(sheets[0]?.id ?? '');
  const [lotId, setLotId] = useState(lots[0]?.id ?? '');
  const [draft, setDraft] = useState<PlanPoint[]>([]);
  const [busy, setBusy] = useState(false);
  const sheet = sheets.find((item) => item.id === sheetId) ?? sheets[0];
  const lotById = useMemo(() => new Map(lots.map((lot) => [lot.id, lot])), [lots]);
  const sheetZones = zones.filter((zone) => zone.sheet_id === sheet?.id);

  function addPoint(event: React.MouseEvent<SVGSVGElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    setDraft((prev) => [...prev, { x, y }]);
  }

  async function save() {
    if (!sheet || !lotId || !isUsablePolygon(draft)) return;
    setBusy(true);
    await immersiveDeskFetch(`/api/workspace/offplan-immersive/${projectId}`, {
      method: 'PATCH',
      body: JSON.stringify({ action: 'zone', sheetId: sheet.id, lotId, polygon: draft })
    });
    setDraft([]);
    setBusy(false);
    onSaved();
  }

  if (!sheet) {
    return (
      <p className="text-sm text-[#5C5852]">
        {locale === 'en' ? 'Upload a master plan or floor plan first.' : locale === 'ar' ? 'ارفع مخططاً أولاً.' : 'Uploadez d’abord un plan de masse ou un plan d’étage.'}
      </p>
    );
  }

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap gap-2">
        {sheets.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setSheetId(item.id);
              setDraft([]);
            }}
            className={`rounded-full border px-3 py-1.5 text-sm ${item.id === sheet.id ? 'border-[#111111] bg-[#111111] text-white' : 'border-[#E7E3DC]'}`}
          >
            {item.label_fr || item.kind}
          </button>
        ))}
      </div>
      <label className="block text-sm">
        <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#5C5852]">Lot</span>
        <select value={lotId} onChange={(event) => setLotId(event.target.value)} className="mt-1 w-full rounded-2xl border border-[#E7E3DC] bg-white px-3 py-2">
          {lots.map((lot) => (
            <option key={lot.id} value={lot.id}>
              {lot.code}
            </option>
          ))}
        </select>
      </label>
      <div className="relative overflow-hidden rounded-[24px] border border-[#E7E3DC] bg-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={sheet.image_url} alt="" className="block h-auto w-full" />
        <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" className="absolute inset-0 h-full w-full cursor-crosshair" onClick={addPoint}>
          {sheetZones.map((zone) => {
            const lot = lotById.get(zone.lot_id);
            if (!lot) return null;
            return (
              <polygon
                key={zone.id}
                points={svgPoints(zone.polygon, 1000, 1000)}
                fill={lotStatusFill(lot.status)}
                stroke={lotStatusStroke(lot.status)}
                strokeWidth={4}
              />
            );
          })}
          {draft.length > 0 ? (
            <polyline points={svgPoints(draft, 1000, 1000)} fill="rgba(17,17,17,0.12)" stroke="#111111" strokeWidth={4} />
          ) : null}
        </svg>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => setDraft([])} className="rounded-full border border-[#E7E3DC] px-4 py-2 text-sm font-semibold">
          {locale === 'en' ? 'Clear points' : locale === 'ar' ? 'مسح النقاط' : 'Effacer les points'}
        </button>
        <button
          type="button"
          disabled={busy || !isUsablePolygon(draft) || !lotId}
          onClick={() => void save()}
          className="rounded-full bg-[#111111] px-4 py-2 text-sm font-semibold text-white disabled:opacity-40"
        >
          {locale === 'en' ? 'Save zone' : locale === 'ar' ? 'حفظ المنطقة' : 'Enregistrer la zone'}
        </button>
      </div>
      <p className="text-xs text-[#5C5852]">
        {locale === 'en'
          ? 'Click the plan to draw a polygon, then save it to the selected lot.'
          : locale === 'ar'
            ? 'انقر على المخطط لرسم مضلع ثم احفظه للوحدة المختارة.'
            : 'Cliquez le plan pour dessiner un polygone, puis enregistrez-le sur le lot choisi.'}
      </p>
    </div>
  );
}
