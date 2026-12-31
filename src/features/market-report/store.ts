import { getSupabase, getSupabaseAdmin } from '@/lib/data';
import { sendMail } from '@/lib/mail';
import { buildMarketReport, reportHasPublishableData, type MarketReportPayload } from './build';
import { currentPeriod } from '@/features/market-data/stats';

export async function getPublishedReport(period: string): Promise<MarketReportPayload | null> {
  const supabase = getSupabase();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('market_reports')
    .select('payload, status')
    .eq('period', period)
    .eq('status', 'published')
    .maybeSingle();
  if (error || !data?.payload) return null;
  return data.payload as MarketReportPayload;
}

export async function listPublishedPeriods(): Promise<string[]> {
  const supabase = getSupabase();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('market_reports')
    .select('period')
    .eq('status', 'published')
    .order('period', { ascending: false });
  if (error || !data) return [];
  return data.map((row) => String(row.period));
}

export async function generateAndStoreReport(period = currentPeriod()): Promise<MarketReportPayload> {
  const payload = await buildMarketReport(period);
  const admin = getSupabaseAdmin();
  if (admin && reportHasPublishableData(payload)) {
    await admin.from('market_reports').upsert(
      {
        period,
        status: 'published',
        payload,
        generated_at: payload.generatedAt
      },
      { onConflict: 'period' }
    );
  }
  return payload;
}

export async function subscribeToReport(email: string, locale: 'fr' | 'en' | 'ar'): Promise<boolean> {
  const admin = getSupabaseAdmin();
  if (!admin) return false;
  const { error } = await admin.from('market_report_subscribers').upsert(
    { email: email.trim().toLowerCase(), locale, confirmed: true, unsubscribed_at: null },
    { onConflict: 'email' }
  );
  return !error;
}

export async function emailSubscribers(payload: MarketReportPayload): Promise<{ sent: number; skipped: number }> {
  const admin = getSupabaseAdmin();
  if (!admin) return { sent: 0, skipped: 0 };
  const { data } = await admin
    .from('market_report_subscribers')
    .select('email, locale')
    .is('unsubscribed_at', null);
  const rows = data ?? [];
  let sent = 0;
  let skipped = 0;
  for (const row of rows) {
    const locale: 'fr' | 'en' | 'ar' = row.locale === 'en' || row.locale === 'ar' ? row.locale : 'fr';
    const subject =
      locale === 'en'
        ? `Tivela market report ${payload.period}`
        : locale === 'ar'
          ? `تقرير سوق Tivela ${payload.period}`
          : `Rapport marché Tivela ${payload.period}`;
    const text = [
      payload.notes[locale],
      '',
      `https://tivela.ma/${locale}/rapport-marche/${payload.period}`,
      `PDF: https://tivela.ma/api/rapport-marche/${payload.period}/pdf?locale=${locale}`,
      '',
      locale === 'en' ? 'Indicative figures, not a contractual valuation.' : locale === 'ar' ? 'أرقام استرشادية.' : 'Chiffres indicatifs, non contractuels.'
    ].join('\n');
    const result = await sendMail({ to: row.email, subject, text });
    if (result.sent) sent += 1;
    else skipped += 1;
  }
  if (sent > 0) {
    await admin.from('market_reports').update({ emailed_at: new Date().toISOString() }).eq('period', payload.period);
  }
  return { sent, skipped };
}
