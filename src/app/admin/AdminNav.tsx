'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Users, Building2, MessageSquare, Presentation } from 'lucide-react';

const LINKS = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/leads', label: 'Leads', icon: Users },
  { href: '/admin/programs', label: 'Programmes', icon: Building2 },
  { href: '/admin/conversations', label: 'Conversations', icon: MessageSquare },
  { href: '/admin/previews', label: 'Chevaux de Troie', icon: Presentation }
];

export function AdminNav() {
  const pathname = usePathname();

  return (
    <header className="border-b border-limestone/10 bg-charcoal sticky top-0 z-40">
      <div className="max-w-[1400px] mx-auto px-5 md:px-8 h-14 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/admin" className="flex items-center gap-2.5">
            <svg width="26" height="26" viewBox="0 0 64 64" aria-hidden="true">
              <rect width="64" height="64" rx="7" className="fill-charcoal-2" />
              <rect x="14" y="15" width="36" height="2.5" className="fill-brass" />
              <rect x="30.75" y="15" width="2.5" height="30" className="fill-brass" />
              <rect x="26" y="49" width="12" height="2.5" className="fill-brass-deep" opacity="0.55" />
            </svg>
            <span className="flex items-baseline gap-2">
              <span className="font-display text-[19px] tracking-[0.1em]">TIVELA</span>
              <span className="text-[9px] uppercase tracking-luxe text-brass">Admin</span>
            </span>
          </Link>
          <nav className="hidden sm:flex items-center gap-1" aria-label="Admin">
            {LINKS.map((l) => {
              const active = pathname === l.href;
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-[3px] text-[12px] transition-colors ${
                    active ? 'bg-brass/15 text-brass border border-brass/30' : 'text-alabaster/70 hover:text-alabaster border border-transparent'
                  }`}
                >
                  <l.icon size={13} />
                  <span className="hidden md:inline">{l.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
        <Link href="/" className="text-[11px] uppercase tracking-[0.16em] text-slate hover:text-brass transition-colors">
          ← Site
        </Link>
      </div>
    </header>
  );
}
