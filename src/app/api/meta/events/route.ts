import { NextResponse } from 'next/server';
import { z } from 'zod';
import { META_STANDARD_EVENTS } from '@/lib/meta/pixel';
import { getMetaCapiConfig, sendMetaCapiEvent } from '@/lib/meta/capi';

export const runtime = 'nodejs';

const BodySchema = z.object({
  event_name: z.enum(META_STANDARD_EVENTS),
  event_id: z.string().min(8).max(180),
  event_source_url: z.string().url().max(2000).optional(),
  custom_data: z.record(z.union([z.string(), z.number(), z.boolean(), z.array(z.string())])).optional(),
  email: z.string().email().max(160).optional().nullable(),
  phone: z.string().min(6).max(30).optional().nullable(),
  first_name: z.string().max(80).optional().nullable(),
  last_name: z.string().max(80).optional().nullable(),
  city: z.string().max(80).optional().nullable(),
  country: z.string().max(8).optional().nullable(),
  fbp: z.string().max(200).optional().nullable(),
  fbc: z.string().max(200).optional().nullable()
});

function clientIp(req: Request): string | undefined {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0]?.trim();
  return req.headers.get('x-real-ip') ?? undefined;
}

function decodeCookieValue(value: string): string | undefined {
  try {
    return decodeURIComponent(value);
  } catch {
    return undefined;
  }
}

function readCookie(header: string | null, name: string): string | undefined {
  if (!header) return undefined;
  const match = header.split('; ').find((part) => part.startsWith(`${name}=`));
  return match ? decodeCookieValue(match.slice(name.length + 1)) : undefined;
}

export async function POST(req: Request) {
  if (!getMetaCapiConfig().configured) {
    return NextResponse.json({ skipped: true });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }

  const parsed = BodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'invalid_body' }, { status: 400 });
  }

  const data = parsed.data;
  const cookieHeader = req.headers.get('cookie');

  const result = await sendMetaCapiEvent({
    eventName: data.event_name,
    eventId: data.event_id,
    eventSourceUrl: data.event_source_url,
    customData: data.custom_data,
    user: {
      email: data.email,
      phone: data.phone,
      firstName: data.first_name,
      lastName: data.last_name,
      city: data.city,
      country: data.country,
      fbp: data.fbp || readCookie(cookieHeader, '_fbp'),
      fbc: data.fbc || readCookie(cookieHeader, '_fbc'),
      clientIpAddress: clientIp(req),
      clientUserAgent: req.headers.get('user-agent')
    }
  });

  if (result.skipped) {
    return NextResponse.json({ skipped: true });
  }

  if (!result.ok) {
    return NextResponse.json({ ok: false, error: result.error ?? 'meta_capi_failed' }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
