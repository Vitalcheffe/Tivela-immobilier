import { NextResponse } from 'next/server';
import { getMarketZones, toZoneMedian } from '@/lib/data';

export const runtime = 'nodejs';

export async function GET() {
  const zones = (await getMarketZones()).map(toZoneMedian);
  return NextResponse.json({ zones });
}
