import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getDeveloperProjectBySlug, getSupabaseAdmin } from '@/lib/data';
import { saveLead } from '@/lib/leads';
import { clientIp, rateLimitedDurable } from '@/lib/rate-limit';
import { toOffPlanProgramme } from '@/lib/programmes';
import { paymentLines, trueCostQuote } from '@/features/catalogue/payment-math';
import { buildSchedulePdf } from '@/features/catalogue/pdf-schedule';
import { fixtureBundle } from '@/features/catalogue/fixture';

export const runtime = 'nodejs';

const Schema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().email().max(160),
  phone: z.string().trim().min(6).max(30),
  locale: z.enum(['fr', 'en', 'ar']).optional(),
  price: z.number().positive().optional()
});

export async function POST(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (await rateLimitedDurable(`offplan-schedule:${clientIp(req)}`, 6, 10 * 60 * 1000)) {
    return NextResponse.json({ error: 'rate_limited' }, { status: 429 });
  }
  const parsed = Schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'invalid_body' }, { status: 400 });

  const fixture = fixtureBundle(slug);
  const project = fixture?.project ?? (await getDeveloperProjectBySlug(slug));
  if (!project) return NextResponse.json({ error: 'not_found' }, { status: 404 });
  const programme = fixture?.programme ?? toOffPlanProgramme(project);
  const locale = parsed.data.locale ?? 'fr';
  const price = parsed.data.price ?? programme.priceFrom ?? 0;
  const lines = paymentLines(programme.paymentPlan, price, locale);
  const quote = trueCostQuote(programme.country, programme.city, price, programme.currency);

  if (!fixture) {
    const admin = getSupabaseAdmin();
    if (admin) {
      await saveLead({
        name: parsed.data.name,
        email: parsed.data.email,
        phone: parsed.data.phone,
        interest: `echeancier · ${programme.title.fr}`,
        interest_property: slug,
        source: 'brochure',
        language: locale
      });
    }
  }

  const pdf = buildSchedulePdf([
    `Tivela — ${programme.title[locale]}`,
    `${programme.city}${programme.zone ? ` · ${programme.zone}` : ''}`,
    `Prix ${price} ${programme.currency}`,
    ...lines.map((line) => `${line.label} ${line.pct}% : ${line.amount} ${programme.currency}`),
    `Cout acquisition indicatif : ${Math.round(quote.totalAcquisition)} ${quote.currency}`,
    'Indicatif, non contractuel.'
  ]);

  return new NextResponse(new Uint8Array(pdf), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${slug}-echeancier.pdf"`
    }
  });
}
