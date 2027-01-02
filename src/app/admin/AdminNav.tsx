'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, Users, Building2, MessageSquare, Presentation, LogOut, Clapperboard } from 'lucide-react';

const LINKS = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/leads', label: 'Leads', icon: Users },
  { href: '/admin/programs', label: 'Programmes', icon: Building2 },
  { href: '/admin/catalog', label: 'Catalogue', icon: Building2 },
  { href: '/admin/market-intel', label: 'Veille marché', icon: Building2 },
  { href: '/admin/moderation', label: 'Modération', icon: Building2 },
  { href: '/admin/conversations', label: 'Conversations', icon: MessageSquare },
  { href: '/admin/previews', label: 'Previews', icon: Presentation },
  { href: '/admin/accounts', label: 'Comptes', icon: Users },
  { href: '/admin/staff', label: 'Staff', icon: Users },
  { href: '/admin/content', label: 'Contenu', icon: Clapperboard },
  { href: '/admin/audit', label: 'Audit', icon: Users }
];

export function AdminNav() {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.replace('/admin/login');
    router.refresh();
  }

  return (
    <header className="border-b border-line bg-white sticky top-0 z-40">
      <div className="max-w-[1400px] mx-auto px-5 md:px-8 h-14 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/admin" className="flex items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-full bg-[#111111] text-[10px] font-semibold text-white">TV</span>
            <span className="font-bold">Tivela Admin</span>
          </Link>
          <nav className="hidden sm:flex items-center gap-1">
            {LINKS.map((l) => {
              const active = pathname === l.href;
              return (
                <Link key={l.href} href={l.href} className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm ${active ? 'bg-brand-soft text-brand' : 'text-muted hover:text-ink'}`}>
                  <l.icon size={14} />
                  <span className="hidden md:inline">{l.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/fr" className="text-sm text-muted hover:text-brand">Site</Link>
          <button type="button" onClick={logout} className="text-sm text-muted hover:text-ink inline-flex items-center gap-1">
            <LogOut size={14} /> Logout
          </button>
        </div>
      </div>
    </header>
  );
}
