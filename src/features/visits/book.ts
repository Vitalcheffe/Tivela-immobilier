import { randomUUID } from 'node:crypto';
import { getSupabaseAdmin } from '@/lib/data';
import { sendMail } from '@/lib/mail';
import { saveLead } from '@/lib/leads';
import { buildVisitIcs } from './ics';

export interface VisitSlot {
  id: string;
  userId: string;
  startsAt: string;
  endsAt: string;
  timezone: string;
}

export async function listOpenSlots(listingSlug?: string | null): Promise<VisitSlot[]> {
  const admin = getSupabaseAdmin();
  if (!admin) return [];

  let agentIds: string[] | null = null;
  if (listingSlug) {
    const property = await admin.from('properties').select('owner_user_id, agency_id').eq('slug', listingSlug).maybeSingle();
    if (property.data?.owner_user_id) agentIds = [property.data.owner_user_id as string];
    else if (property.data?.agency_id) {
      const seats = await admin.from('agency_seats').select('user_id').eq('agency_id', property.data.agency_id);
      agentIds = (seats.data ?? []).map((row) => String(row.user_id)).filter(Boolean);
    } else {
      const project = await admin.from('developer_projects').select('developer_user_id').eq('slug', listingSlug).maybeSingle();
      if (project.data?.developer_user_id) agentIds = [project.data.developer_user_id as string];
    }
    // Annonce inconnue ou sans agent : aucun créneau, jamais ceux des autres agences.
    if (!agentIds || agentIds.length === 0) return [];
  }

  let query = admin
    .from('agent_availability')
    .select('id, user_id, starts_at, ends_at, timezone')
    .eq('active', true)
    .gte('starts_at', new Date().toISOString())
    .order('starts_at', { ascending: true })
    .limit(20);
  if (agentIds) query = query.in('user_id', agentIds);

  const { data, error } = await query;
  if (error || !data) return [];

  const booked = await admin
    .from('visit_bookings')
    .select('agent_user_id, starts_at')
    .eq('status', 'confirmed')
    .gte('starts_at', new Date().toISOString());
  const taken = new Set((booked.data ?? []).map((row) => `${row.agent_user_id}|${row.starts_at}`));

  return data
    .filter((row) => !taken.has(`${row.user_id}|${row.starts_at}`))
    .map((row) => ({
      id: String(row.id),
      userId: String(row.user_id),
      startsAt: String(row.starts_at),
      endsAt: String(row.ends_at),
      timezone: String(row.timezone ?? 'Africa/Casablanca')
    }));
}

export async function bookVisit(input: {
  slotId: string;
  listingSlug?: string | null;
  name: string;
  email?: string | null;
  phone?: string | null;
  locale: 'fr' | 'en' | 'ar';
}): Promise<{ ok: boolean; bookingId?: string; error?: string }> {
  const admin = getSupabaseAdmin();
  if (!admin) return { ok: false, error: 'store_unavailable' };
  if (!input.email && !input.phone) return { ok: false, error: 'missing_contact' };

  const slot = await admin
    .from('agent_availability')
    .select('id, user_id, starts_at, ends_at, timezone, active')
    .eq('id', input.slotId)
    .maybeSingle();
  if (!slot.data || !slot.data.active) return { ok: false, error: 'slot_unavailable' };

  const clash = await admin
    .from('visit_bookings')
    .select('id')
    .eq('agent_user_id', slot.data.user_id)
    .eq('starts_at', slot.data.starts_at)
    .eq('status', 'confirmed')
    .maybeSingle();
  if (clash.data) return { ok: false, error: 'slot_taken' };

  const lead = await saveLead({
    name: input.name,
    email: input.email,
    phone: input.phone,
    interest: input.listingSlug ? `Visite ${input.listingSlug}` : 'Demande de visite',
    interest_property: input.listingSlug ?? null,
    source: 'rdv',
    language: input.locale,
    summary: `RDV visite ${slot.data.starts_at}`
  });

  const uid = `${randomUUID()}@tivela.ma`;
  const inserted = await admin
    .from('visit_bookings')
    .insert({
      lead_id: lead.id ?? null,
      listing_slug: input.listingSlug ?? null,
      agent_user_id: slot.data.user_id,
      starts_at: slot.data.starts_at,
      ends_at: slot.data.ends_at,
      timezone: slot.data.timezone,
      visitor_name: input.name,
      visitor_email: input.email ?? null,
      visitor_phone: input.phone ?? null,
      locale: input.locale,
      status: 'confirmed',
      ics_uid: uid
    })
    .select('id')
    .single();
  if (inserted.error || !inserted.data) return { ok: false, error: 'not_saved' };

  await sendVisitConfirmation({
    bookingId: inserted.data.id as string,
    uid,
    startsAt: new Date(String(slot.data.starts_at)),
    endsAt: new Date(String(slot.data.ends_at)),
    name: input.name,
    email: input.email,
    agentUserId: String(slot.data.user_id),
    listingSlug: input.listingSlug ?? null,
    locale: input.locale
  });

  return { ok: true, bookingId: inserted.data.id as string };
}

export async function sendVisitConfirmation(input: {
  bookingId: string;
  uid: string;
  startsAt: Date;
  endsAt: Date;
  name: string;
  email?: string | null;
  agentUserId: string;
  listingSlug: string | null;
  locale: 'fr' | 'en' | 'ar';
}): Promise<void> {
  const admin = getSupabaseAdmin();
  const when = input.startsAt.toISOString();
  const title = input.listingSlug ? `Visite Tivela — ${input.listingSlug}` : 'Visite Tivela';
  const ics = buildVisitIcs({
    uid: input.uid,
    startsAt: input.startsAt,
    endsAt: input.endsAt,
    title,
    description: `Rendez-vous confirmé pour ${input.name}.`,
    location: input.listingSlug
  });

  const recipients = new Set<string>();
  if (input.email) recipients.add(input.email);
  if (admin) {
    const { data } = await admin.from('user_profiles').select('email').eq('user_id', input.agentUserId).maybeSingle();
    if (typeof data?.email === 'string' && data.email.includes('@')) recipients.add(data.email);
  }

  const mailCopy = {
    fr: { hello: `Bonjour ${input.name},`, body: `Votre visite est confirmée : ${when}.`, ics: 'Le fichier calendrier est joint.', sign: 'Tivela Immobilier' },
    en: { hello: `Hello ${input.name},`, body: `Your visit is confirmed: ${when}.`, ics: 'The calendar file is attached.', sign: 'Tivela Immobilier' },
    ar: { hello: `مرحباً ${input.name}،`, body: `زيارتك مؤكدة: ${when}.`, ics: 'ملف التقويم مرفق.', sign: 'تيفيلا للعقارات' }
  }[input.locale] ?? { hello: `Bonjour ${input.name},`, body: `Votre visite est confirmée : ${when}.`, ics: 'Le fichier calendrier est joint.', sign: 'Tivela Immobilier' };
  for (const to of recipients) {
    await sendMail({
      to,
      subject: title,
      text: [mailCopy.hello, '', mailCopy.body, mailCopy.ics, '', mailCopy.sign].join('\n'),
      attachments: [{ filename: 'visite-tivela.ics', content: Buffer.from(ics).toString('base64'), contentType: 'text/calendar' }]
    });
  }

  if (admin) {
    await admin.from('visit_bookings').update({ confirmation_sent_at: new Date().toISOString() }).eq('id', input.bookingId);
  }
}
