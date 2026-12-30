import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/data';
import { requireAdminActor } from '@/lib/admin-auth';

export const runtime = 'nodejs';

export async function GET() {
  if (!(await requireAdminActor('analytics.view'))) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ error: 'store_unavailable' }, { status: 503 });
  const { data, error } = await admin.from('market_intel_aggregates').select('city, zone, property_type, currency, price_per_sqm_median, listing_volume, sample_count, period, collected_at, source_site').order('collected_at', { ascending: false }).limit(2000);
  if (error) return NextResponse.json({ error: 'migration_required' }, { status: 503 });
  const header = 'city,zone,property_type,currency,price_per_sqm_median,listing_volume,sample_count,period,collected_at,source_site';
  const lines = (data ?? []).map((row) =>
    [row.city, row.zone ?? '', row.property_type, row.currency, row.price_per_sqm_median ?? '', row.listing_volume ?? '', row.sample_count ?? '', row.period, row.collected_at, row.source_site]
      .map((value) => `"${String(value).replace(/"/g, '""')}"`)
      .join(',')
  );
  return new NextResponse([header, ...lines].join('\n'), {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="tivela-veille-marche.csv"'
    }
  });
}
