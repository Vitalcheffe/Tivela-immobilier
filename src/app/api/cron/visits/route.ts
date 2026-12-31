import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/data';
import { sendMail } from '@/lib/mail';
import { sendWhatsAppTemplate } from '@/features/messaging/provider';
import { WHATSAPP_TEMPLATES } from '@/features/messaging/templates';

export const runtime = 'nodejs';

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const auth = req.headers.get('authorization');
  if (!secret || auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ error: 'store_unavailable' }, { status: 503 });

  const from = new Date(Date.now() + 20 * 60 * 60 * 1000).toISOString();
  const to = new Date(Date.now() + 28 * 60 * 60 * 1000).toISOString();
  const { data } = await admin
    .from('visit_bookings')
    .select('id, visitor_name, visitor_email, visitor_phone, starts_at, listing_slug, locale')
    .eq('status', 'confirmed')
    .is('reminder_sent_at', null)
    .gte('starts_at', from)
    .lte('starts_at', to)
    .limit(50);

  let reminded = 0;
  for (const booking of data ?? []) {
    const when = String(booking.starts_at);
    if (booking.visitor_email) {
      await sendMail({
        to: booking.visitor_email,
        subject: 'Rappel de visite Tivela',
        text: `Bonjour ${booking.visitor_name || ''},\n\nRappel : votre visite est prévue le ${when}.\n\nTivela Immobilier`
      });
    }
    if (booking.visitor_phone) {
      await sendWhatsAppTemplate({
        to: booking.visitor_phone,
        name: WHATSAPP_TEMPLATES.visitReminder,
        language: booking.locale === 'en' || booking.locale === 'ar' ? booking.locale : 'fr',
        bodyParams: [when]
      });
    }
    await admin.from('visit_bookings').update({ reminder_sent_at: new Date().toISOString() }).eq('id', booking.id);
    reminded += 1;
  }

  return NextResponse.json({ ok: true, reminded });
}
