'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Briefcase,
  Building2,
  CalendarDays,
  Folder,
  LayoutGrid,
  MessageCircle,
  Search,
  Users
} from 'lucide-react';
import { Link, usePathname, useRouter } from '@/i18n/navigation';
import { TivelaLogo } from '@/components/brand/TivelaLogo';
import { osCopy } from './copy';
import './workspace-os.css';

export interface OsNavItem {
  id: string;
  label: string;
  href?: string;
  onSelect?: () => void;
  icon?: 'grid' | 'work' | 'time' | 'calendar' | 'folder' | 'chat' | 'people' | 'building';
}

const ICONS = {
  grid: LayoutGrid,
  work: Briefcase,
  time: CalendarDays,
  calendar: CalendarDays,
  folder: Folder,
  chat: MessageCircle,
  people: Users,
  building: Building2
} as const;

export interface OsNotice {
  id: string;
  title: string;
  body: string;
}

export function WorkspaceShell({
  locale,
  roleLabel,
  nav,
  activeId,
  notices = [],
  initials = 'TV',
  children
}: {
  locale: string;
  roleLabel: string;
  nav: OsNavItem[];
  activeId: string;
  notices?: OsNotice[];
  initials?: string;
  children: React.ReactNode;
}) {
  const copy = osCopy(locale);
  const pathname = usePathname();
  const router = useRouter();
  const [palette, setPalette] = useState(false);
  const [notes, setNotes] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPalette(true);
      }
      if (event.key === 'Escape') {
        setPalette(false);
        setQuery('');
        setNotes(false);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const commands = useMemo(() => {
    const base = [
      ...nav.map((item) => ({ id: item.id, label: item.label, href: item.href, onSelect: item.onSelect })),
      { id: 'buyer', label: copy.buyer, href: '/workspace/acheteur' },
      { id: 'owner', label: copy.owner, href: '/workspace/proprietaire' },
      { id: 'agent', label: copy.agent, href: '/workspace/agent' },
      { id: 'agency', label: copy.agency, href: '/workspace/agence' },
      { id: 'developer', label: copy.developer, href: '/workspace/promoteur' },
      { id: 'map', label: copy.map, href: '/carte' },
      { id: 'site', label: copy.site, href: '/' },
      { id: 'login', label: copy.login, href: '/login' }
    ];
    const q = query.trim().toLowerCase();
    return q ? base.filter((item) => item.label.toLowerCase().includes(q) || item.id.includes(q)) : base;
  }, [nav, copy, query]);

  function closePalette() {
    setPalette(false);
    setQuery('');
  }

  function go(item: { href?: string; onSelect?: () => void }) {
    closePalette();
    if (item.onSelect) item.onSelect();
    else if (item.href) router.push(item.href);
  }

  return (
    <div className="tivela-os">
      <div className="tivela-os-shell">
        <header className="tivela-os-top" data-skel="top">
          <Link href="/" className="tivela-os-brand" aria-label={copy.brand}>
            <TivelaLogo variant="mark" size="sm" theme="light" />
            <span>{copy.brand}</span>
          </Link>

          <nav className="tivela-os-pills" aria-label={roleLabel}>
            {nav.map((item) => {
              const active = item.id === activeId;
              const Icon = ICONS[item.icon ?? 'grid'];
              const content = (
                <>
                  <Icon size={15} />
                  <span>{item.label}</span>
                </>
              );
              if (item.href) {
                return (
                  <Link key={item.id} href={item.href} className={`tivela-os-pill${active ? ' is-active' : ''}`} aria-current={active ? 'page' : undefined}>
                    {content}
                  </Link>
                );
              }
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`tivela-os-pill${active ? ' is-active' : ''}`}
                  aria-current={active ? 'page' : undefined}
                  onClick={item.onSelect}
                >
                  {content}
                </button>
              );
            })}
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginInlineStart: 'auto' }}>
            <button type="button" className="tivela-os-iconbtn" aria-label={copy.search} onClick={() => setPalette(true)}>
              <Search size={16} />
            </button>
            <div style={{ position: 'relative' }}>
              <button type="button" className="tivela-os-iconbtn" aria-label={copy.notifications} onClick={() => setNotes((v) => !v)}>
                <Bell size={16} />
                {notices.length > 0 ? <span className="tivela-os-dot" /> : null}
              </button>
              {notes ? (
                <div className="tivela-os-note" role="dialog" aria-label={copy.notifications}>
                  <p className="tivela-os-kicker">{copy.notifications}</p>
                  {notices.length === 0 ? (
                    <p style={{ fontSize: 13, color: 'var(--os-muted)' }}>{copy.noNotes}</p>
                  ) : (
                    notices.map((notice) => (
                      <article key={notice.id} style={{ padding: '8px 0', borderBottom: '1px solid var(--os-line)' }}>
                        <strong style={{ fontSize: 13 }}>{notice.title}</strong>
                        <p style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--os-muted)' }}>{notice.body}</p>
                      </article>
                    ))
                  )}
                </div>
              ) : null}
            </div>
            <Link href="/login" className="tivela-os-avatar" aria-label={copy.account}>
              {initials}
            </Link>
          </div>
        </header>
        {children}
      </div>

      <nav className="tivela-os-mobile" aria-label={roleLabel}>
        {nav.slice(0, 5).map((item) => {
          const active = item.id === activeId;
          if (item.href) {
            return (
              <Link key={item.id} href={item.href} className={active ? 'is-active' : ''}>
                {item.label}
              </Link>
            );
          }
          return (
            <button key={item.id} type="button" className={active ? 'is-active' : ''} onClick={item.onSelect}>
              {item.label}
            </button>
          );
        })}
      </nav>

      {palette ? (
        <div className="tivela-os-overlay" onClick={closePalette}>
          <div className="tivela-os-palette" onClick={(event) => event.stopPropagation()} role="dialog" aria-label={copy.command}>
            <input
              autoFocus
              className="tivela-os-input"
              style={{ border: 0, borderRadius: 0, padding: 16 }}
              placeholder={copy.commandHint}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <ul style={{ listStyle: 'none', margin: 0, padding: 8, maxHeight: 320, overflow: 'auto' }}>
              {commands.length === 0 ? (
                <li style={{ padding: '12px', color: 'var(--os-muted)', fontSize: 13 }}>
                  {locale === 'en' ? 'No matching view.' : locale === 'ar' ? 'لا نتيجة.' : 'Aucune vue correspondante.'}
                </li>
              ) : null}
              {commands.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => go(item)}
                    style={{
                      width: '100%',
                      textAlign: 'start',
                      border: 0,
                      background: pathname === item.href ? 'rgba(47,85,255,0.08)' : 'transparent',
                      borderRadius: 12,
                      padding: '10px 12px',
                      font: 'inherit',
                      cursor: 'pointer'
                    }}
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
    </div>
  );
}
