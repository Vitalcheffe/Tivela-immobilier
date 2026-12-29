export const META_STANDARD_EVENTS = [
  'PageView',
  'ViewContent',
  'Search',
  'Lead',
  'Schedule',
  'CompleteRegistration',
  'InitiateCheckout'
] as const;

export type MetaStandardEvent = (typeof META_STANDARD_EVENTS)[number];

export type MetaEventParams = Record<string, string | number | boolean | string[] | undefined>;

type FbqFn = {
  (...args: unknown[]): void;
  queue?: unknown[];
  loaded?: boolean;
  version?: string;
  callMethod?: (...args: unknown[]) => void;
};

declare global {
  interface Window {
    fbq?: FbqFn;
    _fbq?: FbqFn;
  }
}

export function getMetaPixelId(): string | undefined {
  const id = process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim();
  return id ? id : undefined;
}

export function createEventId(eventName: MetaStandardEvent, context = ''): string {
  const stamp = Date.now().toString(36);
  const entropy =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}`;
  const safeContext = context.replace(/[^a-zA-Z0-9/_-]/g, '').slice(0, 96);
  return safeContext ? `${eventName}.${safeContext}.${stamp}.${entropy}` : `${eventName}.${stamp}.${entropy}`;
}

function decodeCookieValue(value: string): string | undefined {
  try {
    return decodeURIComponent(value);
  } catch {
    return undefined;
  }
}

function readCookie(name: string): string | undefined {
  if (typeof document === 'undefined') return undefined;
  const match = document.cookie.split('; ').find((part) => part.startsWith(`${name}=`));
  return match ? decodeCookieValue(match.slice(name.length + 1)) : undefined;
}

export function getMetaBrowserIds(): { fbp?: string; fbc?: string } {
  return {
    fbp: readCookie('_fbp'),
    fbc: readCookie('_fbc')
  };
}

export function trackMetaEvent(
  eventName: MetaStandardEvent,
  params: MetaEventParams = {},
  options: { eventId?: string; eventSourceUrl?: string } = {}
): string | null {
  if (typeof window === 'undefined') return null;
  const pixelId = getMetaPixelId();
  if (!pixelId) return null;

  const eventId = options.eventId ?? createEventId(eventName, window.location.pathname);
  const eventSourceUrl = options.eventSourceUrl ?? window.location.href;
  const browserIds = getMetaBrowserIds();

  window.fbq?.('track', eventName, params, { eventID: eventId });

  void fetch('/api/meta/events', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    keepalive: true,
    body: JSON.stringify({
      event_name: eventName,
      event_id: eventId,
      event_source_url: eventSourceUrl,
      custom_data: params,
      fbp: browserIds.fbp,
      fbc: browserIds.fbc
    })
  }).catch(() => {
    /* tracking must never block UX */
  });

  return eventId;
}

export function trackMetaPageView(pathname?: string): string | null {
  return trackMetaEvent('PageView', pathname ? { page_path: pathname } : {});
}
