import { NextResponse } from 'next/server';
import { getProperties, getSupabaseAdmin } from '@/lib/data';
import { sendMail } from '@/lib/mail';
import { rankRecommendations } from '@/features/recommendations/rank';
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

  const listings = (await getProperties()).map((item) => ({
    slug: item.slug,
    city: item.city,
    category: item.category,
    base_price: item.base_price,
    currency: item.currency,
    title: item.title_fr
  }));
  if (listings.length === 0) return NextResponse.json({ ok: true, sent: 0, reason: 'empty_catalog' });

  const { data: buyers } = await admin.from('user_profiles').select('user_id, email, phone').eq('role', 'buyer').limit(200);
  let sent = 0;
  for (const buyer of buyers ?? []) {
    if (!buyer.email) continue;
    const recent = await admin
      .from('recommendation_sends')
      .select('id')
      .eq('user_id', buyer.user_id)
      .gte('sent_at', new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString())
      .maybeSingle();
    if (recent.data) continue;

    const favs = await admin.from('listing_favorites').select('listing_slug').eq('user_id', buyer.user_id);
    const searches = await admin.from('saved_searches').select('city, max_price').eq('user_id', buyer.user_id).eq('active', true);
    const ranked = rankRecommendations(listings, {
      favorites: (favs.data ?? []).map((row) => String(row.listing_slug)),
      viewed: [],
      city: (searches.data?.[0]?.city as string | null) ?? null,
      maxPrice: searches.data?.[0]?.max_price ? Number(searches.data[0].max_price) : null
    });
    if (ranked.length === 0) continue;

    const lines = ranked.map((row) => {
      const listing = listings.find((item) => item.slug === row.slug);
      return listing ? `${listing.title} — https://tivela.ma/fr/collection/${listing.slug}` : null;
    }).filter(Boolean);

    await sendMail({
      to: buyer.email,
      subject: 'Votre sélection Tivela de la semaine',
      text: ['Voici des biens publiés proches de vos favoris et recherches :', '', ...lines, '', 'Les prix restent indicatifs.', '', 'Tivela Immobilier'].join('\n')
    });
    if (buyer.phone) {
      await sendWhatsAppTemplate({
        to: buyer.phone,
        name: WHATSAPP_TEMPLATES.weeklyReco,
        language: 'fr',
        bodyParams: [ranked.map((row) => row.slug).join(', ')]
      });
    }
    await admin.from('recommendation_sends').insert({
      user_id: buyer.user_id,
      email: buyer.email,
      listing_slugs: ranked.map((row) => row.slug)
    });
    sent += 1;
  }

  return NextResponse.json({ ok: true, sent });
}
