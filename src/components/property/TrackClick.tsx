'use client';

export function trackListingEvent(event: 'whatsapp_click' | 'phone_click' | 'favorite' | 'compare', slug: string) {
  void fetch('/api/analytics/events', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ event, listing_slug: slug, path: typeof window !== 'undefined' ? window.location.pathname : null })
  });
}
