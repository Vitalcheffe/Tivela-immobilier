import type { SupabaseClient } from '@supabase/supabase-js';
import { parseCsv } from './csv';
import { parseXlsx } from './xlsx';
import { applyMapping, suggestMapping, validateImportRow, type ImportField } from './import-validate';
import { MAX_IMPORT_BYTES, MAX_IMPORT_ROWS } from './limits';
import { upsertImportedListing } from './apply-listings';

export async function processImportJob(
  admin: SupabaseClient,
  job: { id: string; owner_user_id: string | null; agency_id: string | null; payload: Record<string, unknown> }
): Promise<Record<string, unknown>> {
  const owner = job.owner_user_id;
  if (!owner) throw new Error('missing_owner');
  const path = String(job.payload.path || '');
  const filename = String(job.payload.filename || path);
  const mappingInput = (job.payload.mapping ?? {}) as Record<string, string>;
  const apply = Boolean(job.payload.apply);
  const downloaded = await admin.storage.from('listing-media').download(path);
  if (downloaded.error || !downloaded.data) throw new Error('download_failed');
  const buffer = Buffer.from(await downloaded.data.arrayBuffer());
  if (buffer.length > MAX_IMPORT_BYTES) throw new Error('file_too_large');

  const parsed = filename.toLowerCase().endsWith('.xlsx') || filename.toLowerCase().endsWith('.xls')
    ? await parseXlsx(buffer)
    : parseCsv(buffer.toString('utf8'));
  if (parsed.rows.length > MAX_IMPORT_ROWS) throw new Error('too_many_rows');

  const mapping = Object.keys(mappingInput).length ? mappingInput : suggestMapping(parsed.headers);
  const { data: batch, error } = await admin
    .from('import_batches')
    .insert({
      job_id: job.id,
      owner_user_id: owner,
      agency_id: job.agency_id,
      filename,
      mapping,
      status: 'validating',
      row_count: parsed.rows.length
    })
    .select('id')
    .single();
  if (error || !batch) throw new Error(error?.message || 'batch_failed');

  let errorCount = 0;
  const report: Array<{ row: number; errors: string[] }> = [];
  for (const [index, raw] of parsed.rows.entries()) {
    const mapped = applyMapping(raw, mapping as Record<string, ImportField>);
    const validated = validateImportRow(mapped);
    const errors = validated.ok ? [] : validated.errors;
    if (!validated.ok) errorCount += 1;
    let listingId: string | null = null;
    if (validated.ok && apply) {
      const saved = await upsertImportedListing(admin, {
        listing: validated.value,
        ownerUserId: owner,
        agencyId: job.agency_id,
        source: 'import'
      });
      listingId = saved.id;
    }
    await admin.from('import_rows').insert({
      batch_id: batch.id,
      row_number: index + 2,
      raw,
      normalized: validated.ok ? validated.value : null,
      errors,
      listing_id: listingId
    });
    if (errors.length) report.push({ row: index + 2, errors });
  }

  await admin
    .from('import_batches')
    .update({
      status: apply ? 'applied' : 'ready',
      error_count: errorCount,
      report: { errors: report.slice(0, 200) }
    })
    .eq('id', batch.id);

  return { batch_id: batch.id, rows: parsed.rows.length, errors: errorCount, mapping, applied: apply };
}
