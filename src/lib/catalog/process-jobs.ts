import type { SupabaseClient } from '@supabase/supabase-js';
import { CATALOG_JOB_BATCH } from './limits';
import { claimJobs, completeJob, failJob } from './jobs';
import { processBrochureJob } from './process-brochure';
import { processImportJob } from './process-import';
import { syncListingFeed } from './feed-sync';

export async function processCatalogJobs(admin: SupabaseClient, worker = 'cron'): Promise<{ processed: number; failed: number }> {
  const jobs = await claimJobs(admin, worker, CATALOG_JOB_BATCH);
  let processed = 0;
  let failed = 0;
  for (const job of jobs) {
    try {
      let result: Record<string, unknown> = {};
      if (job.kind === 'brochure') result = await processBrochureJob(admin, job);
      else if (job.kind === 'import') result = await processImportJob(admin, job);
      else if (job.kind === 'feed_sync') result = await syncListingFeed(admin, String(job.payload.feed_id || ''));
      else result = { skipped: true };
      await completeJob(admin, job.id, result);
      processed += 1;
    } catch (error) {
      failed += 1;
      await failJob(admin, job, error instanceof Error ? error.message : 'job_failed');
    }
  }
  return { processed, failed };
}
