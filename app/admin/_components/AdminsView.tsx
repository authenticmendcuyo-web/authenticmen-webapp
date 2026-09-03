'use client';

import { useState, useEffect } from 'react';
import { dataLayer, type Role, type Profile } from '@/lib/data';
import { RolePill } from './shared';
import { ROLE_CFG } from '../_lib';
import { nameFromEmail } from '@/lib/names';
import { ShieldCheck, Eye, Users, Plus, X } from 'lucide-react';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getInitials(name?: string | null, email?: string | null): string {
  if (name) {
    return name.split(' ').map(p => p[0]).slice(0, 2).join('').toUpperCase();
  }
  return email?.charAt(0).toUpperCase() ?? '?';
}

const ROLE_DEFS: { role: Role; label: string; desc: string; icon: React.ComponentType<{ className?: string }> }[] = [
  {
    role: 'super_admin',
    label: 'Super Admin',
    desc: 'Full access — members, contributions, roles, and all settings.',
    icon: ShieldCheck,
  },
  {
    role: 'coordinator',
    label: 'Coordinator',
    desc: 'Can add and edit members, record contributions. Cannot delete or manage roles.',
    icon: Users,
  },
  {
    role: 'viewer',
    label: 'Viewer',
    desc: 'Read-only access. Can view the register and export CSV.',
    icon: Eye,
  },
];

const ROLE_ICON_BG: Record<Role, string> = {
  super_admin: 'bg-amber-50 text-amber-600',
  coordinator: 'bg-sky-50 text-sky-600',
  viewer: 'bg-stone-100 text-stone-500',
};

// ─── Invite modal ─────────────────────────────────────────────────────────────

interface InviteModalProps {
  onClose: () => void;
  onSave: () => void;
}

function InviteModal({ onClose, onSave }: InviteModalProps) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<Role>('coordinator');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!firstName.trim() || !email.trim()) return;
    setSaving(true);
    setError('');
    const result = await dataLayer.createAdmin({ firstName: firstName.trim(), lastName: lastName.trim(), email: email.trim(), role });
    if (result.ok) {
      onSave();
      onClose();
    } else {
      setError(result.error ?? 'Something went wrong. Please try again.');
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-start justify-between mb-5">
          <div>
            <h3 className="font-serif font-bold text-stone-900 text-xl">Add admin</h3>
            <p className="text-sm text-stone-400 mt-0.5">Create a new admin account and assign their role.</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-stone-100 text-stone-400 hover:text-stone-600 transition-colors -mr-1 -mt-1">
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div className="mb-4 px-3 py-2.5 rounded-lg bg-red-50 border border-red-100 text-red-700 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1.5">
                First name <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={firstName}
                onChange={e => setFirstName(e.target.value)}
                required
                placeholder="Emeka"
                autoFocus
                className="w-full rounded-lg border border-stone-100 bg-stone-50 px-3 py-2.5 text-base text-stone-900 placeholder:text-stone-300 focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/15 focus:bg-white transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1.5">
                Last name
              </label>
              <input
                type="text"
                value={lastName}
                onChange={e => setLastName(e.target.value)}
                placeholder="Obi"
                className="w-full rounded-lg border border-stone-100 bg-stone-50 px-3 py-2.5 text-base text-stone-900 placeholder:text-stone-300 focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/15 focus:bg-white transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1.5">
              Email address <span className="text-red-400">*</span>
            </label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              placeholder="emeka@example.com"
              className="w-full rounded-lg border border-stone-100 bg-stone-50 px-3 py-2.5 text-base text-stone-900 placeholder:text-stone-300 focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/15 focus:bg-white transition-all"
            />
          </div>

          {/* Role picker — visual cards, not a bare select */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-2">
              Role <span className="text-red-400">*</span>
            </label>
            <div className="space-y-2">
              {ROLE_DEFS.map(({ role: r, label, desc, icon: Icon }) => {
                const selected = role === r;
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRole(r)}
                    className={[
                      'w-full flex items-start gap-3 p-3 rounded-xl border text-left transition-all',
                      selected
                        ? 'border-stone-900 bg-stone-50'
                        : 'border-stone-100 hover:border-stone-200 hover:bg-stone-50/50',
                    ].join(' ')}
                  >
                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${selected ? ROLE_ICON_BG[r] : 'bg-stone-100 text-stone-400'}`}>
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0">
                      <p className={`text-sm font-semibold leading-none mb-0.5 ${selected ? 'text-stone-900' : 'text-stone-600'}`}>{label}</p>
                      <p className="text-xs text-stone-400 leading-relaxed">{desc}</p>
                    </div>
                    {/* Selection indicator */}
                    <div className={`w-4 h-4 rounded-full border-2 shrink-0 mt-0.5 ml-auto transition-colors ${selected ? 'border-stone-900 bg-stone-900' : 'border-stone-200'}`}>
                      {selected && (
                        <svg viewBox="0 0 16 16" fill="white" className="w-full h-full p-[3px]">
                          <path fillRule="evenodd" d="M12.416 3.376a.75.75 0 0 1 .208 1.04l-5 7.5a.75.75 0 0 1-1.154.114l-3-3a.75.75 0 0 1 1.06-1.06l2.353 2.353 4.493-6.74a.75.75 0 0 1 1.04-.207Z" clipRule="evenodd" />
                        </svg>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 bg-gold text-stone-950 font-semibold py-3 rounded-lg text-sm transition-colors disabled:opacity-60 cursor-pointer"
            >
              {saving ? 'Creating…' : 'Create admin'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-3 rounded-lg border border-stone-100 text-stone-600 text-sm hover:bg-stone-50 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Main view ────────────────────────────────────────────────────────────────

export function AdminsView({ currentRole }: { currentRole: Role }) {
  const isSuperAdmin = currentRole === 'super_admin';

  const [admins, setAdmins] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [showInvite, setShowInvite] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Profile | null>(null);

  async function load() {
    const a = await dataLayer.listAdmins();
    setAdmins(a);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function handleRoleChange(id: string, role: Role) {
    setSavingId(id);
    await dataLayer.setRole(id, role);
    await load();
    setSavingId(null);
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    await dataLayer.deleteAdmin(deleteTarget.id);
    setDeleteTarget(null);
    await load();
  }

  return (
    <div className="space-y-6">

      {/* ── Role reference cards ──────────────────────────── */}
      <div className="grid sm:grid-cols-3 gap-3">
        {ROLE_DEFS.map(({ role, label, desc, icon: Icon }) => (
          <div key={role} className="bg-white rounded-2xl border border-stone-100 shadow-sm shadow-stone-200/40 p-4">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-3 ${ROLE_ICON_BG[role]}`}>
              <Icon className="w-4 h-4" />
            </div>
            <p className="text-sm font-semibold text-stone-900 mb-1">{label}</p>
            <p className="text-xs text-stone-400 leading-relaxed">{desc}</p>
          </div>
        ))}
      </div>

      {/* ── Team table ────────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-stone-100 shadow-sm shadow-stone-200/40 overflow-hidden">
        {/* Table header bar */}
        <div className="px-5 py-4 border-b border-stone-100 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-stone-900">Admin team</h2>
            {!loading && (
              <p className="text-xs text-stone-400 mt-0.5">{admins.length} member{admins.length !== 1 ? 's' : ''}</p>
            )}
          </div>
          {isSuperAdmin && (
            <button
              onClick={() => setShowInvite(true)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold bg-gold hover:bg-gold-dark text-stone-950 px-3.5 py-2 rounded-lg transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add admin
            </button>
          )}
        </div>

        {loading ? (
          <div className="text-sm text-stone-400 py-10 text-center">Loading…</div>
        ) : admins.length === 0 ? (
          <div className="text-center py-12 text-stone-400">
            <p className="text-sm">No admins yet.</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-stone-100 bg-stone-50 text-left">
                <th className="px-5 py-3 text-xs font-semibold text-stone-500 uppercase tracking-wide">Admin</th>
                <th className="px-5 py-3 text-xs font-semibold text-stone-500 uppercase tracking-wide">Role</th>
                <th className="px-5 py-3 text-xs font-semibold text-stone-500 uppercase tracking-wide hidden sm:table-cell">Added</th>
                {isSuperAdmin && <th className="px-5 py-3" />}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {admins.map(admin => (
                <tr key={admin.id} className="hover:bg-stone-50 transition-colors group">
                  {/* Admin identity */}
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      {/* <div className="w-8 h-8 rounded-full bg-stone-800 flex items-center justify-center shrink-0">
                        <span className="text-white text-[10px] font-bold">
                          {getInitials(admin.full_name, admin.email)}
                        </span>
                      </div> */}
                      <div>
                        <p className="font-medium text-stone-900 leading-none mb-0.5">
                          {admin.full_name || nameFromEmail(admin.email) || '—'}
                        </p>
                        <p className="text-xs text-stone-400">{admin.email ?? '—'}</p>
                      </div>
                    </div>
                  </td>

                  {/* Role — editable for super_admin */}
                  <td className="px-5 py-3.5">
                    {isSuperAdmin ? (
                      <div className="relative w-fit">
                        <select
                          value={admin.role}
                          onChange={e => handleRoleChange(admin.id, e.target.value as Role)}
                          disabled={savingId === admin.id}
                          className="text-xs rounded-lg border border-stone-100 bg-stone-50 pl-3 pr-7 py-1.5 text-stone-700 font-medium focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/15 disabled:opacity-50 appearance-none cursor-pointer transition-all"
                        >
                          <option value="viewer">Viewer</option>
                          <option value="coordinator">Coordinator</option>
                          <option value="super_admin">Super Admin</option>
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 right-2 flex items-center">
                          {savingId === admin.id ? (
                            <svg className="animate-spin w-3 h-3 text-stone-400" viewBox="0 0 24 24" fill="none">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4Z" />
                            </svg>
                          ) : (
                            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-3 h-3 text-stone-400">
                              <path strokeLinecap="round" strokeLinejoin="round" d="m4 6 4 4 4-4" />
                            </svg>
                          )}
                        </div>
                      </div>
                    ) : (
                      <RolePill role={admin.role} />
                    )}
                  </td>

                  {/* Date added */}
                  <td className="px-5 py-3.5 text-xs text-stone-400 hidden sm:table-cell">
                    {admin.created_at
                      ? new Date(admin.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
                      : '—'}
                  </td>

                  {/* Actions */}
                  {isSuperAdmin && (
                    <td className="px-5 py-3.5 text-right">
                      <button
                        onClick={() => setDeleteTarget(admin)}
                        className="text-xs text-stone-300 hover:text-red-500 transition-colors cursor-pointer opacity-0 group-hover:opacity-100"
                      >
                        Remove
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* ── Invite modal ──────────────────────────────────── */}
      {showInvite && (
        <InviteModal
          onClose={() => setShowInvite(false)}
          onSave={load}
        />
      )}

      {/* ── Remove confirmation ───────────────────────────── */}
      {deleteTarget && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4" onClick={() => setDeleteTarget(null)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6" onClick={e => e.stopPropagation()}>
            <h3 className="font-serif font-bold text-stone-900 text-xl mb-1">Remove admin?</h3>
            <p className="text-sm text-stone-500 mb-6">
              This will remove <strong>{deleteTarget.full_name || nameFromEmail(deleteTarget.email) || deleteTarget.email}</strong> from the admin team. They will lose all access immediately.
            </p>
            <div className="flex gap-3">
              <button
                onClick={handleDelete}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-3 rounded-lg text-sm transition-colors cursor-pointer"
              >
                Yes, remove
              </button>
              <button
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-3 rounded-lg border border-stone-100 text-stone-600 text-sm hover:bg-stone-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}