import type { SupabaseClient } from '@supabase/supabase-js';
import { INTEL_ADAPTERS, runAdapter } from './adapters';

export async function collectMarketIntel(admin: SupabaseClient): Promise<Record<string, unknown>> {
  const run = await admin.from('market_intel_runs').insert({ status: 'running' }).select('id').single();
  if (run.error || !run.data?.id) {
    return { run_id: null, ok: 0, failed: 1, status: 'failed', error: run.error?.message || 'run_insert_failed' };
  }
  const runId = run.data.id as string;
  const period = new Date().toISOString().slice(0, 7);
  let ok = 0;
  let failed = 0;

  for (const adapter of INTEL_ADAPTERS) {
    const result = await runAdapter(adapter);
    for (const event of result.events) {
      await admin.from('market_intel_events').insert({
        run_id: runId,
        adapter: adapter.id,
        level: event.level,
        message: event.message
      });
    }
    const useful = result.aggregates.some((row) => row.pricePerSqm != null || row.listingVolume != null);
    if (!useful) failed += 1;
    else ok += 1;

    for (const row of result.aggregates) {
      if (row.pricePerSqm == null && row.listingVolume == null) continue;
      await admin.from('market_intel_aggregates').insert({
        run_id: runId,
        source_site: adapter.id,
        country: row.country,
        city: row.city,
        zone: null,
        property_type: row.propertyType,
        currency: row.currency,
        price_per_sqm_median: row.pricePerSqm,
        listing_volume: row.listingVolume,
        sample_count: row.listingVolume ?? 0,
        period
      });
    }
    for (const lead of result.leads) {
      await admin.from('market_intel_leads').upsert(
        {
          run_id: runId,
          source_site: adapter.id,
          programme_name: lead.programmeName,
          developer_name: lead.developerName,
          city: lead.city,
          country: lead.country,
          last_seen_at: new Date().toISOString()
        },
        { onConflict: 'source_site,programme_name,city' }
      );
    }
  }

  const status = failed && ok ? 'partial' : failed && !ok ? 'failed' : 'succeeded';
  if (runId) {
    await admin
      .from('market_intel_runs')
      .update({ status, finished_at: new Date().toISOString(), summary: { ok, failed } })
      .eq('id', runId);
  }
  return { run_id: runId, ok, failed, status };
}
