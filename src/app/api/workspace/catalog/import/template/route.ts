import { NextResponse } from 'next/server';
import { importTemplateCsv } from '@/lib/catalog/csv';
import { importTemplateXlsx } from '@/lib/catalog/xlsx';
import { requireCatalogActor } from '@/lib/catalog/http';

export const runtime = 'nodejs';

export async function GET(req: Request) {
  const actor = await requireCatalogActor(req);
  if (actor instanceof NextResponse) return actor;
  const format = new URL(req.url).searchParams.get('format') === 'xlsx' ? 'xlsx' : 'csv';
  if (format === 'xlsx') {
    const bytes = await importTemplateXlsx();
    return new NextResponse(Uint8Array.from(bytes), {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': 'attachment; filename="tivela-import.xlsx"'
      }
    });
  }
  return new NextResponse(importTemplateCsv(), {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="tivela-import.csv"'
    }
  });
}
