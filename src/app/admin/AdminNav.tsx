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
          <Link href="/admin" className="flex items-baseline gap-2">
            <span className="font-display text-lg tracking-[0.08em]">TIVELA</span>
            <span className="text-[9px] uppercase tracking-luxe text-brass">Admin</span>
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
