'use client';

import { FormEvent, useEffect, useState } from 'react';
import { authedFetch } from '@/lib/workspace-api';

export function VisitSlotsDesk({ locale, preview = false }: { locale: string; preview?: boolean }) {
  const fr = locale !== 'en' && locale !== 'ar';
  const [slots, setSlots] = useState<Array<{ id: string; starts_at: string; ends_at: string }>>([]);
  const [bookings, setBookings] = useState<Array<{ id: string; starts_at: string; visitor_name: string | null; listing_slug: string | null }>>([]);

  async function load() {
    const res = await authedFetch('/api/workspace/visits');
    if (!res?.ok) return;
    const body = await res.json();
    setSlots(body.slots ?? []);
    setBookings(body.bookings ?? []);
  }

  // Dans l'aperçu public des espaces (pages partenaires), rien n'est chargé ni envoyé.
  useEffect(() => {
    if (!preview) void load();
  }, [preview]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const start = String(form.get('start') || '');
    const end = String(form.get('end') || '');
    if (!start || !end) return;
    await authedFetch('/api/workspace/visits', {
      method: 'POST',
      body: JSON.stringify({ startsAt: new Date(start).toISOString(), endsAt: new Date(end).toISOString() })
    });
    event.currentTarget.reset();
    await load();
  }

  return (
    <section className="mb-6 rounded-[28px] border border-[#E7E3DC] bg-white p-5">
      <h2 className="font-display text-2xl tracking-tight">{fr ? 'Créneaux de visite' : locale === 'ar' ? 'مواعيد الزيارة' : 'Viewing slots'}</h2>
      <p className="mt-1 text-sm text-[#736E66]">
        {fr ? 'Publiez uniquement vos disponibilités réelles. L’assistant ne propose que ces créneaux.' : 'Publish only real availability. The assistant offers these slots only.'}
      </p>
      <form onSubmit={(event) => void onSubmit(event)} aria-hidden={preview} className="mt-4 grid gap-2 md:grid-cols-3">
        <input name="start" type="datetime-local" required className="min-h-11 rounded-2xl border border-[#E7E3DC] px-3 py-2 text-base" />
        <input name="end" type="datetime-local" required className="min-h-11 rounded-2xl border border-[#E7E3DC] px-3 py-2 text-base" />
        <button type="submit" className="rounded-full bg-[#111111] px-4 py-2 text-sm font-semibold text-white">
          {fr ? 'Ajouter' : 'Add'}
        </button>
      </form>
      <ul className="mt-4 space-y-1 text-sm text-[#5C5852]">
        {slots.length === 0 ? <li>{fr ? 'Aucun créneau publié.' : 'No slot published.'}</li> : slots.map((slot) => <li key={slot.id}>{slot.starts_at}</li>)}
      </ul>
      <h3 className="mt-4 text-sm font-semibold">{fr ? 'Visites confirmées' : 'Confirmed viewings'}</h3>
      <ul className="mt-2 space-y-1 text-sm text-[#5C5852]">
        {bookings.length === 0 ? <li>—</li> : bookings.map((item) => <li key={item.id}>{item.starts_at} · {item.visitor_name || '—'} · {item.listing_slug || ''}</li>)}
      </ul>
    </section>
  );
}
