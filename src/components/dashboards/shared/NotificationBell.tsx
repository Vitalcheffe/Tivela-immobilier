'use client';

import { useEffect, useState } from 'react';
import { authedFetch } from '@/lib/workspace-api';
import { getBrowserSupabase } from '@/lib/supabase/client';

interface Notice {
  id: string;
  title: string;
  body: string | null;
  href: string | null;
  read_at: string | null;
}

export function NotificationBell({ locale }: { locale: string }) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<Notice[]>([]);
  const label = locale === 'en' ? 'Notifications' : locale === 'ar' ? 'الإشعارات' : 'Notifications';

  async function load() {
    const res = await authedFetch('/api/workspace/notifications');
    if (!res?.ok) return;
    const body = await res.json();
    setItems(body.notifications ?? []);
  }

  useEffect(() => {
    void load();
    const client = getBrowserSupabase();
    if (!client) return;
    const channel = client
      .channel('tivela-notifications')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications' }, () => {
        void load();
      })
      .subscribe();
    return () => {
      void client.removeChannel(channel);
    };
  }, []);

  const unread = items.filter((item) => !item.read_at).length;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="glass relative rounded-full px-3 py-2 text-[12px] font-semibold"
        aria-label={label}
      >
        {label}
        {unread > 0 ? <span className="ms-1 tabular-nums">{unread}</span> : null}
      </button>
      {open ? (
        <div className="absolute end-0 z-50 mt-2 w-72 rounded-2xl border border-[#E7E3DC] bg-white p-3 shadow-lg">
          {items.length === 0 ? (
            <p className="text-xs text-[#736E66]">{locale === 'en' ? 'No notification yet.' : locale === 'ar' ? 'لا إشعار بعد.' : 'Aucune notification.'}</p>
          ) : (
            <ul className="max-h-72 space-y-2 overflow-auto">
              {items.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    className="w-full text-start"
                    onClick={() => {
                      void authedFetch('/api/workspace/notifications', { method: 'PATCH', body: JSON.stringify({ id: item.id }) });
                      if (item.href) window.location.href = item.href;
                    }}
                  >
                    <p className={`text-sm ${item.read_at ? 'text-[#736E66]' : 'font-semibold'}`}>{item.title}</p>
                    {item.body ? <p className="text-xs text-[#736E66]">{item.body}</p> : null}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}
    </div>
  );
}
