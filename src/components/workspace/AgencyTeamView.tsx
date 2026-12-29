'use client';

import { useEffect, useMemo, useState } from 'react';
import { TEAM_ROLE_LABELS, TEAM_SEAT_CAP, loc, type TeamMember, type TeamSeatRole } from '@/lib/workspace-demo';
import { useWorkspaceTeam } from '@/lib/workspace-api';
import { tWorkspace } from './copy';
import { InitialsBadge, StatusPill, SurfaceCard } from './workspace-ui';

const ROLES: TeamSeatRole[] = ['owner', 'manager', 'agent', 'assistant'];

export function AgencyTeamView({ locale }: { locale: string }) {
  const copy = tWorkspace(locale);
  const teamLoad = useWorkspaceTeam();
  const [members, setMembers] = useState<TeamMember[] | null>(null);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', role: 'agent' as TeamSeatRole });

  const roster = members ?? teamLoad.data;
  const active = roster.filter((m) => m.active);
  const seatsUsed = active.length;
  const seatPct = Math.min(100, (seatsUsed / TEAM_SEAT_CAP) * 100);

  const canInvite = seatsUsed < TEAM_SEAT_CAP;

  useEffect(() => {
    if (!inviteOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setInviteOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [inviteOpen]);

  const sorted = useMemo(() => [...roster].sort((a, b) => Number(b.active) - Number(a.active)), [roster]);

  function update(next: TeamMember[]) {
    setMembers(next);
  }

  function invite() {
    if (!canInvite || !form.name.trim() || !form.email.trim()) return;
    const initials = form.name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? '')
      .join('');
    update([
      ...roster,
      {
        id: `T-${Date.now()}`,
        name: form.name.trim(),
        initials: initials || 'NV',
        email: form.email.trim(),
        role: form.role,
        market: 'both',
        active: true
      }
    ]);
    setForm({ name: '', email: '', role: 'agent' });
    setInviteOpen(false);
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-stone-500">{copy.team}</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-[#0A0A0A]">{copy.teamTitle}</h1>
          <p className="mt-2 text-sm text-stone-500">{teamLoad.source === 'api' ? copy.sourceApi : copy.sourceDemo}</p>
        </div>
        <button
          type="button"
          onClick={() => setInviteOpen(true)}
          disabled={!canInvite}
          className="rounded-lg bg-[#0A0A0A] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-40"
        >
          {copy.invite}
        </button>
      </div>

      <SurfaceCard className="mt-6 p-5">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-medium text-[#0A0A0A]">
            <span className="tabular-nums">
              {seatsUsed} / {TEAM_SEAT_CAP}
            </span>{' '}
            {copy.seats}
          </p>
          {!canInvite ? <StatusPill tone="amber">{copy.seatFull}</StatusPill> : <StatusPill tone="emerald">{copy.demo}</StatusPill>}
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#F4F3EF]">
          <div className="h-full rounded-full bg-[#0A0A0A] transition-all" style={{ width: `${seatPct}%` }} />
        </div>
      </SurfaceCard>

      <SurfaceCard className="mt-4 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-start text-sm">
            <thead className="bg-[#FAFAFA] text-[11px] uppercase tracking-[0.12em] text-stone-500">
              <tr>
                <th className="px-4 py-3 font-semibold">{copy.name}</th>
                <th className="px-4 py-3 font-semibold">{copy.email}</th>
                <th className="px-4 py-3 font-semibold">{copy.role}</th>
                <th className="px-4 py-3 font-semibold" />
              </tr>
            </thead>
            <tbody>
              {sorted.map((member) => (
                <tr key={member.id} className={`border-t border-[#E7E5E4] ${member.active ? '' : 'opacity-50'}`}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <InitialsBadge initials={member.initials} size="sm" tone="stone" />
                      <span className="font-medium text-[#0A0A0A]">{member.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-stone-500">{member.email}</td>
                  <td className="px-4 py-3">
                    <select
                      className="rounded-lg border border-[#E7E5E4] bg-white px-2 py-1.5 text-xs"
                      value={member.role}
                      disabled={!member.active || member.role === 'owner'}
                      onChange={(e) =>
                        update(roster.map((m) => (m.id === member.id ? { ...m, role: e.target.value as TeamSeatRole } : m)))
                      }
                    >
                      {ROLES.map((role) => (
                        <option key={role} value={role}>
                          {loc(TEAM_ROLE_LABELS[role], locale)}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-end">
                    {member.active && member.role !== 'owner' ? (
                      <button
                        type="button"
                        className="text-xs font-semibold text-stone-600 underline-offset-2 hover:underline"
                        onClick={() => update(roster.map((m) => (m.id === member.id ? { ...m, active: false } : m)))}
                      >
                        {copy.revoke}
                      </button>
                    ) : member.active ? (
                      <span className="text-xs text-stone-400">{loc(TEAM_ROLE_LABELS.owner, locale)}</span>
                    ) : (
                      <button
                        type="button"
                        disabled={!canInvite}
                        className="text-xs font-semibold text-stone-600 underline-offset-2 hover:underline disabled:opacity-40"
                        onClick={() => update(roster.map((m) => (m.id === member.id ? { ...m, active: true } : m)))}
                      >
                        {copy.restore}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SurfaceCard>

      {inviteOpen ? (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-[#0A0A0A]/30 p-4" onClick={() => setInviteOpen(false)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="invite-title"
            className="w-full max-w-md rounded-2xl border border-[#E7E5E4] bg-white p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="invite-title" className="text-lg font-semibold text-[#0A0A0A]">{copy.inviteTitle}</h2>
            <label className="mt-4 block text-xs font-semibold text-stone-500">
              {copy.name}
              <input className="mt-1 w-full rounded-lg border border-[#E7E5E4] px-3 py-2 text-sm" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </label>
            <label className="mt-3 block text-xs font-semibold text-stone-500">
              {copy.email}
              <input className="mt-1 w-full rounded-lg border border-[#E7E5E4] px-3 py-2 text-sm" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </label>
            <label className="mt-3 block text-xs font-semibold text-stone-500">
              {copy.role}
              <select className="mt-1 w-full rounded-lg border border-[#E7E5E4] px-3 py-2 text-sm" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as TeamSeatRole })}>
                {ROLES.filter((r) => r !== 'owner').map((role) => (
                  <option key={role} value={role}>
                    {loc(TEAM_ROLE_LABELS[role], locale)}
                  </option>
                ))}
              </select>
            </label>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" className="rounded-lg border border-[#E7E5E4] px-3 py-2 text-sm" onClick={() => setInviteOpen(false)}>
                {copy.cancel}
              </button>
              <button type="button" className="rounded-lg bg-[#0A0A0A] px-3 py-2 text-sm font-semibold text-white" onClick={invite}>
                {copy.sendInvite}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
