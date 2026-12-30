'use client';

import { useEffect, useState } from 'react';
import { ADMIN_PERMISSIONS, ADMIN_PERMISSION_LABELS, type AdminPermission } from '@/lib/admin-permissions';

interface StaffRow {
  id: string;
  email: string;
  status: string;
  role_id: string;
}

interface RoleRow {
  id: string;
  name: string;
  is_super_admin: boolean;
}

export function StaffConsole() {
  const [staff, setStaff] = useState<StaffRow[]>([]);
  const [roles, setRoles] = useState<RoleRow[]>([]);
  const [email, setEmail] = useState('');
  const [superAdmin, setSuperAdmin] = useState(false);
  const [roleName, setRoleName] = useState('Collaborateur');
  const [permissions, setPermissions] = useState<AdminPermission[]>(['leads.manage']);
  const [error, setError] = useState('');

  async function load() {
    const res = await fetch('/api/admin/staff');
    if (!res.ok) {
      setError('Accès staff refusé.');
      return;
    }
    const body = (await res.json()) as { staff: StaffRow[]; roles: RoleRow[] };
    setStaff(body.staff ?? []);
    setRoles(body.roles ?? []);
  }

  useEffect(() => {
    void load();
  }, []);

  async function invite(event: React.FormEvent) {
    event.preventDefault();
    setError('');
    const res = await fetch('/api/admin/staff', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email,
        super_admin: superAdmin,
        role_name: roleName,
        permissions
      })
    });
    if (!res.ok) {
      setError('Invitation staff impossible.');
      return;
    }
    setEmail('');
    await load();
  }

  function toggle(permission: AdminPermission) {
    setPermissions((current) =>
      current.includes(permission) ? current.filter((item) => item !== permission) : [...current, permission]
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Staff</h1>
        <p className="text-sm text-muted mt-1">Le super admin invite un collaborateur et lui donne soit tous les droits, soit un rôle sur mesure.</p>
      </div>
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      <form onSubmit={invite} className="card p-5 space-y-3">
        <input className="input" type="email" placeholder="E-mail du collaborateur" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={superAdmin} onChange={(e) => setSuperAdmin(e.target.checked)} />
          Droits super admin
        </label>
        {!superAdmin ? (
          <>
            <input className="input" value={roleName} onChange={(e) => setRoleName(e.target.value)} placeholder="Nom du rôle" />
            <div className="grid gap-2 sm:grid-cols-2">
              {ADMIN_PERMISSIONS.map((permission) => (
                <label key={permission} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={permissions.includes(permission)} onChange={() => toggle(permission)} />
                  {ADMIN_PERMISSION_LABELS[permission]}
                </label>
              ))}
            </div>
          </>
        ) : null}
        <button className="btn-primary" type="submit">Inviter</button>
      </form>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs uppercase tracking-wide text-muted border-b border-line">
              <th className="px-4 py-3">E-mail</th>
              <th className="px-4 py-3">Rôle</th>
              <th className="px-4 py-3">Statut</th>
            </tr>
          </thead>
          <tbody>
            {staff.map((row) => (
              <tr key={row.id} className="border-b border-line last:border-0">
                <td className="px-4 py-3">{row.email}</td>
                <td className="px-4 py-3">{roles.find((role) => role.id === row.role_id)?.name ?? row.role_id}</td>
                <td className="px-4 py-3">{row.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
