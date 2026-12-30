'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Bell, Search } from 'lucide-react';
import { TivelaLogo } from '@/components/brand/TivelaLogo';
import '@/components/workspace-os/workspace-os.css';

const LINKS = [
  { href: '/admin', label: 'Pilotage' },
  { href: '/admin/leads', label: 'Leads' },
  { href: '/admin/programs', label: 'Biens' },
  { href: '/admin/conversations', label: 'Conversations' },
  { href: '/admin/previews', label: 'Previews' }
];

export function AdminOsShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [palette, setPalette] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPalette(true);
      }
      if (event.key === 'Escape') setPalette(false);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  async function logout() {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.replace('/admin/login');
    router.refresh();
  }

  const commands = LINKS.filter((link) => link.label.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <div className="tivela-os">
      <div className="tivela-os-shell">
        <header className="tivela-os-top">
          <Link href="/admin" className="tivela-os-brand">
            <TivelaLogo variant="mark" size="sm" theme="light" />
            <span>TIVELA</span>
          </Link>
          <nav className="tivela-os-pills" aria-label="Admin">
            {LINKS.map((link) => {
              const active = pathname === link.href;
              return (
                <Link key={link.href} href={link.href} className={`tivela-os-pill${active ? ' is-active' : ''}`}>
                  {link.label}
                </Link>
              );
            })}
          </nav>
          <div style={{ display: 'flex', gap: 8, marginInlineStart: 'auto' }}>
            <button type="button" className="tivela-os-iconbtn" aria-label="Recherche" onClick={() => setPalette(true)}>
              <Search size={16} />
            </button>
            <span className="tivela-os-iconbtn" aria-hidden="true">
              <Bell size={16} />
            </span>
            <button type="button" className="tivela-os-btn tivela-os-btn-ghost" onClick={() => void logout()}>
              Sortir
            </button>
          </div>
        </header>
        {children}
      </div>
      <nav className="tivela-os-mobile" aria-label="Admin">
        {LINKS.map((link) => (
          <Link key={link.href} href={link.href} className={pathname === link.href ? 'is-active' : ''}>
            {link.label}
          </Link>
        ))}
      </nav>
      {palette ? (
        <div className="tivela-os-overlay" onClick={() => setPalette(false)}>
          <div className="tivela-os-palette" onClick={(event) => event.stopPropagation()}>
            <input
              autoFocus
              className="tivela-os-input"
              style={{ border: 0, borderRadius: 0, padding: 16 }}
              placeholder="Aller à une vue admin…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            <ul style={{ listStyle: 'none', margin: 0, padding: 8 }}>
              {commands.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setPalette(false)}
                    style={{ display: 'block', padding: '10px 12px', textDecoration: 'none', color: 'inherit' }}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
    </div>
  );
}
