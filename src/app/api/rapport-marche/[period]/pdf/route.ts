import { NextResponse } from 'next/server';
import { generateAndStoreReport, getPublishedReport } from '@/features/market-report/store';
import { renderMarketReportPdf } from '@/features/market-report/pdf';
import { currentPeriod } from '@/features/market-data/stats';

export const runtime = 'nodejs';

export async function GET(req: Request, { params }: { params: Promise<{ period: string }> }) {
  const { period } = await params;
  if (!/^\d{4}-\d{2}$/.test(period)) {
    return NextResponse.json({ error: 'invalid_period' }, { status: 400 });
  }
  const localeParam = new URL(req.url).searchParams.get('locale');
  const locale = localeParam === 'en' || localeParam === 'ar' ? localeParam : 'fr';
  const stored = await getPublishedReport(period);
  const payload = stored ?? (period === currentPeriod() ? await generateAndStoreReport(period) : null);
  if (!payload) return NextResponse.json({ error: 'not_found' }, { status: 404 });
  const pdf = renderMarketReportPdf(payload, locale);
  return new NextResponse(Buffer.from(pdf), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="tivela-marche-${period}.pdf"`
    }
  });
}
