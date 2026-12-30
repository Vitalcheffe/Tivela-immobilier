import type { SupabaseClient } from '@supabase/supabase-js';
import { parseFeedDocument, feedMapping } from './feed-parse';
import { applyMapping, validateImportRow, type ImportField } from './import-validate';
import { MAX_FEED_BYTES, MAX_FEED_LISTINGS } from './limits';
import { upsertImportedListing } from './apply-listings';

export async function syncListingFeed(admin: SupabaseClient, feedId: string): Promise<Record<string, unknown>> {
  const { data: feed, error } = await admin.from('listing_feeds').select('*').eq('id', feedId).maybeSingle();
  if (error || !feed) throw new Error('feed_not_found');

  const run = await admin.from('feed_sync_runs').insert({ feed_id: feedId, status: 'running' }).select('id').single();
  try {
    const response = await fetch(feed.url, {
      headers: { 'User-Agent': 'TivelaCatalog/1.0 (+https://tivela.ma; listing-feed)' },
      signal: AbortSignal.timeout(20000),
      redirect: 'follow'
    });
    if (!response.ok) throw new Error(`feed_http_${response.status}`);
    const buffer = Buffer.from(await response.arrayBuffer());
    if (buffer.length > MAX_FEED_BYTES) throw new Error('feed_too_large');
    const parsed = parseFeedDocument(buffer.toString('utf8'), feed.format === 'xml' || feed.format === 'json' ? feed.format : 'auto');
    if (parsed.rows.length > MAX_FEED_LISTINGS) throw new Error('too_many_rows');
    const mapping = { ...feedMapping(parsed.headers), ...(feed.mapping as Record<string, string>) };
    const seen = new Set<string>();
    let created = 0;
    let updated = 0;
    for (const raw of parsed.rows) {
      const validated = validateImportRow(applyMapping(raw, mapping as Record<ImportField, string>));
      if (!validated.ok || !validated.value.reference) continue;
      seen.add(validated.value.reference);
      const saved = await upsertImportedListing(admin, {
        listing: validated.value,
        ownerUserId: feed.owner_user_id,
        agencyId: feed.agency_id,
        feedId: feed.id,
        source: 'feed'
      });
      if (saved.created) created += 1;
      else updated += 1;
    }

    const existing = await admin.from('properties').select('id, external_ref, listing_state').eq('feed_id', feed.id);
    let unpublished = 0;
    for (const row of existing.data ?? []) {
      if (row.external_ref && !seen.has(row.external_ref) && row.listing_state === 'published') {
        await admin
          .from('properties')
          .update({ listing_state: 'draft', unpublished_at: new Date().toISOString() })
          .eq('id', row.id);
        unpublished += 1;
      }
    }

    await admin
      .from('listing_feeds')
      .update({ last_sync_at: new Date().toISOString(), last_status: 'succeeded', last_error: null })
      .eq('id', feed.id);
    if (run.data) {
      await admin
        .from('feed_sync_runs')
        .update({
          status: 'succeeded',
          created_count: created,
          updated_count: updated,
          unpublished_count: unpublished,
          finished_at: new Date().toISOString()
        })
        .eq('id', run.data.id);
    }
    return { created, updated, unpublished, rows: parsed.rows.length };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'feed_failed';
    await admin.from('listing_feeds').update({ last_status: 'failed', last_error: message }).eq('id', feed.id);
    if (run.data) {
      await admin.from('feed_sync_runs').update({ status: 'failed', error: message, finished_at: new Date().toISOString() }).eq('id', run.data.id);
    }
    throw err;
  }
}

export async function syncDueFeeds(admin: SupabaseClient, limit: number): Promise<number> {
  const { data } = await admin.from('listing_feeds').select('id').eq('active', true).order('last_sync_at', { ascending: true, nullsFirst: true }).limit(limit);
  let count = 0;
  for (const feed of data ?? []) {
    try {
      await syncListingFeed(admin, feed.id);
      count += 1;
    } catch (error) {
      console.error('[feed]', feed.id, error);
    }
  }
  return count;
}
