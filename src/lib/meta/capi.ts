import { createHash } from 'node:crypto';

const GRAPH_VERSION = 'v21.0';

export interface MetaUserInput {
  email?: string | null;
  phone?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  city?: string | null;
  country?: string | null;
  fbp?: string | null;
  fbc?: string | null;
  clientIpAddress?: string | null;
  clientUserAgent?: string | null;
}

export interface MetaServerEventInput {
  eventName: string;
  eventId: string;
  eventSourceUrl?: string | null;
  eventTime?: number;
  customData?: Record<string, unknown>;
  user?: MetaUserInput;
}

export interface MetaCapiResult {
  skipped: boolean;
  ok: boolean;
  status?: number;
  error?: string;
}

function sha256(value: string): string {
  return createHash('sha256').update(value).digest('hex');
}

function hashNormalized(value: string | null | undefined, normalize: (input: string) => string): string | undefined {
  if (!value) return undefined;
  const normalized = normalize(value);
  return normalized ? sha256(normalized) : undefined;
}

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

export function normalizePhone(value: string): string {
  return value.replace(/\D/g, '').replace(/^0+/, '');
}

export function normalizeName(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z]/g, '');
}

export function normalizeCity(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z]/g, '');
}

export function normalizeCountry(value: string): string {
  return value.trim().toLowerCase().replace(/[^a-z]/g, '').slice(0, 2);
}

export function hashMetaUserData(user: MetaUserInput = {}) {
  const em = hashNormalized(user.email, normalizeEmail);
  const ph = hashNormalized(user.phone, normalizePhone);
  const fn = hashNormalized(user.firstName, normalizeName);
  const ln = hashNormalized(user.lastName, normalizeName);
  const ct = hashNormalized(user.city, normalizeCity);
  const country = hashNormalized(user.country, normalizeCountry);

  return {
    ...(em ? { em: [em] } : {}),
    ...(ph ? { ph: [ph] } : {}),
    ...(fn ? { fn: [fn] } : {}),
    ...(ln ? { ln: [ln] } : {}),
    ...(ct ? { ct: [ct] } : {}),
    ...(country ? { country: [country] } : {}),
    ...(user.fbp ? { fbp: user.fbp } : {}),
    ...(user.fbc ? { fbc: user.fbc } : {}),
    ...(user.clientIpAddress ? { client_ip_address: user.clientIpAddress } : {}),
    ...(user.clientUserAgent ? { client_user_agent: user.clientUserAgent } : {})
  };
}

export function getMetaCapiConfig() {
  const pixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim();
  const accessToken = process.env.META_CAPI_ACCESS_TOKEN?.trim();
  const testEventCode = process.env.META_TEST_EVENT_CODE?.trim();
  return {
    pixelId: pixelId || undefined,
    accessToken: accessToken || undefined,
    testEventCode: testEventCode || undefined,
    configured: Boolean(pixelId && accessToken)
  };
}

export async function sendMetaCapiEvent(input: MetaServerEventInput): Promise<MetaCapiResult> {
  const config = getMetaCapiConfig();
  if (!config.configured || !config.pixelId || !config.accessToken) {
    return { skipped: true, ok: true };
  }

  const payload = {
    data: [
      {
        event_name: input.eventName,
        event_time: input.eventTime ?? Math.floor(Date.now() / 1000),
        event_id: input.eventId,
        event_source_url: input.eventSourceUrl || undefined,
        action_source: 'website',
        user_data: hashMetaUserData(input.user),
        ...(input.customData && Object.keys(input.customData).length ? { custom_data: input.customData } : {})
      }
    ],
    ...(config.testEventCode ? { test_event_code: config.testEventCode } : {})
  };

  const url = `https://graph.facebook.com/${GRAPH_VERSION}/${encodeURIComponent(config.pixelId)}/events?access_token=${encodeURIComponent(config.accessToken)}`;

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      return { skipped: false, ok: false, status: response.status, error: 'meta_capi_rejected' };
    }

    return { skipped: false, ok: true, status: response.status };
  } catch {
    return { skipped: false, ok: false, error: 'meta_capi_unreachable' };
  }
}
