'use client';

import { useEffect, useMemo, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { MapPin } from 'lucide-react';
import { agentCopy } from './copy';
import type { DashLocale } from './locale';
import { authedFetch } from '@/lib/workspace-api';

/* ------------------------------------------------------------------ */
/* Les visites du jour de l'agent : heure, visiteur, bien, et un       */
/* itinéraire Google Maps construit sur les coordonnées réelles des    */
/* biens. Aucune adresse inventée : sans coordonnées, pas de lien.     */
/* ------------------------------------------------------------------ */

interface BookingRow {
  id: string;
  listing_slug: string | null;
  starts_at: string;
  visitor_name: string | null;
  status: string;
  listing: { title: string; city: string; lat: number | null; lng: number | null } | null;
}

function isToday(iso: string): boolean {
  const date = new Date(iso);
  const now = new Date();
  return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth() && date.getDate() === now.getDate();
}

function mapsRouteUrl(points: { lat: number; lng: number }[]): string | null {
  const valid = points.filter((point) => Number.isFinite(point.lat) && Number.isFinite(point.lng));
  if (valid.length === 0) return null;
  if (valid.length === 1) {
    return `https://www.google.com/maps/dir/?api=1&destination=${valid[0].lat},${valid[0].lng}`;
  }
  const destination = valid[valid.length - 1];
  const waypoints = valid.slice(0, -1).map((point) => `${point.lat},${point.lng}`).join('|');
  return `https://www.google.com/maps/dir/?api=1&destination=${destination.lat},${destination.lng}&waypoints=${waypoints}`;
}

export function TodayVisits({ locale, preview = false }: { locale: DashLocale | string; preview?: boolean }) {
  const dashLocale: DashLocale = locale === 'ar' ? 'ar' : locale === 'en' ? 'en' : 'fr';
  const copy = agentCopy(dashLocale);
  const [bookings, setBookings] = useState<BookingRow[]>([]);

  useEffect(() => {
    if (preview) return;
    let alive = true;
    (async () => {
      const res = await authedFetch('/api/workspace/visits');
      if (!alive || !res?.ok) return;
      const body = (await res.json()) as { bookings?: BookingRow[] };
      if (alive) setBookings(body.bookings ?? []);
    })();
    return () => {
      alive = false;
    };
  }, [preview]);

  const todays = useMemo(
    () => bookings.filter((booking) => booking.status === 'confirmed' && isToday(booking.starts_at)),
    [bookings]
  );
  const routeUrl = useMemo(
    () => mapsRouteUrl(todays.map((booking) => ({ lat: booking.listing?.lat ?? NaN, lng: booking.listing?.lng ?? NaN }))),
    [todays]
  );

  if (todays.length === 0) return null;
  const fmt = new Intl.DateTimeFormat(dashLocale === 'ar' ? 'ar-MA-u-nu-latn' : locale === 'en' ? 'en-GB' : 'fr-FR', {
    hour: '2-digit',
    minute: '2-digit'
  });

  return (
    <section className="rounded-[24px] border border-[#E7E3DC] bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#736E66]">
          {copy.visitsToday} · {todays.length}
        </p>
        {routeUrl ? (
          <a
            href={routeUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-[#111111] px-4 text-xs font-semibold text-white"
          >
            <MapPin size={13} /> {todays.length > 1 ? copy.visitsRoute : copy.visitsItinerary}
          </a>
        ) : null}
      </div>
      <ol className="mt-3 divide-y divide-[#EDEAE3]">
        {todays.map((booking) => {
          const single = booking.listing && Number.isFinite(booking.listing.lat) && Number.isFinite(booking.listing.lng)
            ? `https://www.google.com/maps/dir/?api=1&destination=${booking.listing.lat},${booking.listing.lng}`
            : null;
          return (
            <li key={booking.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className="font-display text-lg tabular-nums">{fmt.format(new Date(booking.starts_at))}</span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">
                    {booking.listing?.title ?? booking.listing_slug ?? copy.visitsUnknownListing}
                    {booking.listing?.city ? <span className="text-[#736E66]"> · {booking.listing.city}</span> : null}
                  </p>
                  <p className="text-xs text-[#736E66]">{booking.visitor_name ?? copy.visitsUnknownVisitor}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {booking.listing_slug ? (
                  <Link
                    href={`/collection/${booking.listing_slug}`}
                    className="inline-flex min-h-11 items-center rounded-full border border-[#E7E3DC] px-4 text-xs font-semibold"
                  >
                    {copy.visitsOpenListing}
                  </Link>
                ) : null}
                {single ? (
                  <a
                    href={single}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center gap-1 rounded-full border border-[#E7E3DC] px-4 text-xs font-semibold"
                  >
                    <MapPin size={12} /> {copy.visitsItinerary}
                  </a>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
