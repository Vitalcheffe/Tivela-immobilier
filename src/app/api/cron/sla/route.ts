import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/data';
import { adminNotifyEmail } from '@/lib/mail';
import { notifySla } from '@/lib/supply-mail';

export const runtime = 'nodejs';

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const auth = req.headers.get('authorization');
  if (!secret || auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }

  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ error: 'store_unavailable' }, { status: 503 });
  const started = await admin.from('cron_runs').insert({ job: 'sla', ok: null }).select('id').maybeSingle();

  const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { data, error } = await admin
    .from('leads')
    .select('id, name, assigned_user_id, assigned_agency_id, created_at, status, sla_reminded_at')
    .eq('status', 'new')
    .lt('created_at', cutoff)
    .is('sla_reminded_at', null)
    .limit(50);

  if (error) return NextResponse.json({ ok: true, pending_migration: true, reminded: 0 });

  let reminded = 0;
  for (const lead of data ?? []) {
    const recipients = new Set<string>();
    const adminTo = adminNotifyEmail();
    if (adminTo) recipients.add(adminTo);
    if (lead.assigned_user_id) {
      const { data: profile } = await admin.from('user_profiles').select('email').eq('user_id', lead.assigned_user_id).maybeSingle();
      if (profile?.email) recipients.add(profile.email);
    }
    if (lead.assigned_agency_id) {
      const { data: agency } = await admin.from('agencies').select('owner_id').eq('id', lead.assigned_agency_id).maybeSingle();
      if (agency?.owner_id) {
        const { data: owner } = await admin.from('user_profiles').select('email').eq('user_id', agency.owner_id).maybeSingle();
        if (owner?.email) recipients.add(owner.email);
      }
    }
    for (const to of recipients) {
      await notifySla({ to, leadName: lead.name || 'prospect' });
    }
    await admin.from('leads').update({ sla_reminded_at: new Date().toISOString() }).eq('id', lead.id);
    reminded += 1;
  }

  if (started.data?.id) {
    await admin
      .from('cron_runs')
      .update({ finished_at: new Date().toISOString(), ok: true, detail: { reminded } })
      .eq('id', started.data.id);
  }
  return NextResponse.json({ ok: true, reminded });
}
