import { parseCsv } from '@/lib/catalog/csv';
import { asLotStatus } from '@/features/offplan-immersive/status';

export interface LotCsvRow {
  code: string;
  status: ReturnType<typeof asLotStatus>;
  surface: number | null;
  price: number | null;
  bedrooms: number | null;
  orientation: string | null;
  floor_label: string | null;
  stack: string | null;
  view_label: string | null;
  typology: string | null;
}

function num(value: string | undefined): number | null {
  if (!value) return null;
  const n = Number(String(value).replace(/\s/g, '').replace(',', '.'));
  return Number.isFinite(n) && n > 0 ? n : null;
}

function int(value: string | undefined): number | null {
  if (!value) return null;
  const n = Number(value);
  return Number.isInteger(n) && n >= 0 && n <= 12 ? n : null;
}

export function parseLotsCsv(text: string): { rows: LotCsvRow[]; errors: string[] } {
  const parsed = parseCsv(text);
  const errors: string[] = [];
  const rows: LotCsvRow[] = [];
  parsed.rows.forEach((row, index) => {
    const code = (row.code || row.lot || row.reference || '').trim();
    if (!code) {
      errors.push(`Ligne ${index + 2}: code manquant`);
      return;
    }
    rows.push({
      code: code.slice(0, 40),
      status: asLotStatus((row.status || 'disponible').trim().toLowerCase()),
      surface: num(row.surface || row.m2),
      price: num(row.price || row.prix),
      bedrooms: int(row.bedrooms || row.chambres),
      orientation: (row.orientation || '').trim() || null,
      floor_label: (row.floor || row.floor_label || row.etage || '').trim() || null,
      stack: (row.stack || '').trim() || null,
      view_label: (row.view || row.view_label || row.vue || '').trim() || null,
      typology: (row.typology || row.type || '').trim() || null
    });
  });
  return { rows, errors };
}

export const LOTS_CSV_TEMPLATE =
  'code,status,surface,price,bedrooms,orientation,floor,stack,view,typology\nA-101,disponible,86,2450000,2,Sud,1,01,Jardin,T2\n';
